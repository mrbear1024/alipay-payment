'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useState, Suspense } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatAmount, formatDate } from '@/lib/utils'

interface RecordInfo {
  outTradeNo: string
  amount: string
  status: string
  createdAt: string
  paidAt: string | null
  link: { title: string }
}

function PaymentResult() {
  const searchParams = useSearchParams()
  const outTradeNo = searchParams.get('out_trade_no')
  const [record, setRecord] = useState<RecordInfo | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!outTradeNo) {
      setLoading(false)
      return
    }
    fetch(`/api/records?outTradeNo=${outTradeNo}`)
      .then((res) => res.json())
      .then((data) => {
        const found = Array.isArray(data)
          ? data.find((r: RecordInfo) => r.outTradeNo === outTradeNo)
          : null
        setRecord(found || null)
        setLoading(false)
      })
  }, [outTradeNo])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">查询支付结果中...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="text-4xl mb-2">
            {record?.status === 'PAID' ? '✅' : '⏳'}
          </div>
          <CardTitle>
            {record?.status === 'PAID' ? '支付成功' : '支付处理中'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {record ? (
            <>
              <div className="flex justify-between">
                <span className="text-gray-500">商品</span>
                <span>{record.link.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">金额</span>
                <span className="font-bold">¥{formatAmount(record.amount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">订单号</span>
                <span className="font-mono text-xs">{record.outTradeNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">状态</span>
                <Badge
                  variant={record.status === 'PAID' ? 'default' : 'secondary'}
                >
                  {record.status === 'PAID' ? '已支付' : '处理中'}
                </Badge>
              </div>
              {record.paidAt && (
                <div className="flex justify-between">
                  <span className="text-gray-500">支付时间</span>
                  <span>{formatDate(record.paidAt)}</span>
                </div>
              )}
            </>
          ) : (
            <p className="text-center text-gray-500">
              {outTradeNo ? '未找到支付记录，请稍后刷新' : '缺少订单信息'}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default function PayResultPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><p className="text-gray-500">加载中...</p></div>}>
      <PaymentResult />
    </Suspense>
  )
}
