'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatAmount, formatDate } from '@/lib/utils'

interface FormField {
  name: string
  label: string
  type: string
  required: boolean
}

interface PaymentRecord {
  id: string
  outTradeNo: string
  tradeNo: string | null
  amount: string
  status: string
  userInfo: Record<string, string>
  createdAt: string
  paidAt: string | null
}

interface PaymentLinkDetail {
  id: string
  title: string
  description: string | null
  amount: string
  formFields: FormField[]
  isActive: boolean
  createdAt: string
  records: PaymentRecord[]
}

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  PENDING: { label: '待支付', variant: 'secondary' },
  PAID: { label: '已支付', variant: 'default' },
  FAILED: { label: '失败', variant: 'destructive' },
  CLOSED: { label: '已关闭', variant: 'outline' },
}

export default function LinkDetailPage() {
  const params = useParams()
  const [link, setLink] = useState<PaymentLinkDetail | null>(null)
  const [qrCode, setQrCode] = useState<string>('')
  const [loading, setLoading] = useState(true)

  const payUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/pay/${params.id}`
    : ''

  useEffect(() => {
    fetch(`/api/links/${params.id}`)
      .then((res) => res.json())
      .then((data) => {
        setLink(data)
        setLoading(false)
      })
  }, [params.id])

  useEffect(() => {
    if (!payUrl) return
    import('qrcode').then((QRCode) => {
      QRCode.toDataURL(payUrl, { width: 200, margin: 2 }).then(setQrCode)
    })
  }, [payUrl])

  if (loading) {
    return <div className="max-w-4xl mx-auto p-6">加载中...</div>
  }

  if (!link) {
    return <div className="max-w-4xl mx-auto p-6">收款链接不存在</div>
  }

  const copyUrl = () => {
    navigator.clipboard.writeText(payUrl)
    alert('支付链接已复制到剪贴板')
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <Link href="/" className="text-blue-600 hover:underline text-sm">
          &larr; 返回列表
        </Link>
        <h1 className="text-2xl font-bold mt-2">{link.title}</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader>
            <CardTitle>收款信息</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-500">金额</span>
              <span className="font-bold text-lg">¥{formatAmount(link.amount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">状态</span>
              <Badge variant={link.isActive ? 'default' : 'secondary'}>
                {link.isActive ? '启用' : '停用'}
              </Badge>
            </div>
            {link.description && (
              <div>
                <span className="text-gray-500">描述</span>
                <p className="mt-1">{link.description}</p>
              </div>
            )}
            <div>
              <span className="text-gray-500">表单字段</span>
              <div className="mt-1 flex flex-wrap gap-1">
                {(link.formFields as FormField[]).map((f) => (
                  <Badge key={f.name} variant="outline">
                    {f.label}
                    {f.required && ' *'}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">创建时间</span>
              <span>{formatDate(link.createdAt)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>支付链接 & 二维码</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            {qrCode && (
              <img src={qrCode} alt="支付二维码" className="w-48 h-48" />
            )}
            <p className="text-sm text-gray-500 text-center break-all">
              {payUrl}
            </p>
            <Button variant="outline" onClick={copyUrl}>
              复制链接
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            支付记录（{link.records.length} 笔）
          </CardTitle>
        </CardHeader>
        <CardContent>
          {link.records.length === 0 ? (
            <p className="text-gray-500 text-center py-4">暂无支付记录</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>订单号</TableHead>
                  <TableHead>金额</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>用户信息</TableHead>
                  <TableHead>创建时间</TableHead>
                  <TableHead>支付时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {link.records.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-mono text-xs">
                      {record.outTradeNo}
                    </TableCell>
                    <TableCell>¥{formatAmount(record.amount)}</TableCell>
                    <TableCell>
                      <Badge variant={statusMap[record.status]?.variant || 'secondary'}>
                        {statusMap[record.status]?.label || record.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {Object.entries(record.userInfo || {}).map(([k, v]) => (
                        <div key={k}>
                          {k}: {v}
                        </div>
                      ))}
                    </TableCell>
                    <TableCell>{formatDate(record.createdAt)}</TableCell>
                    <TableCell>
                      {record.paidAt ? formatDate(record.paidAt) : '-'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
