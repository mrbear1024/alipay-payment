'use client'

import { useEffect, useState } from 'react'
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

interface PaymentLink {
  id: string
  title: string
  description: string | null
  amount: string
  isActive: boolean
  createdAt: string
  _count: { records: number }
}

export default function HomePage() {
  const [links, setLinks] = useState<PaymentLink[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/links')
      .then((res) => res.json())
      .then((data) => {
        setLinks(data)
        setLoading(false)
      })
  }, [])

  const toggleActive = async (id: string, isActive: boolean) => {
    await fetch(`/api/links/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !isActive }),
    })
    setLinks((prev) =>
      prev.map((l) => (l.id === id ? { ...l, isActive: !isActive } : l))
    )
  }

  const deleteLink = async (id: string) => {
    if (!confirm('确认删除该收款链接？')) return
    await fetch(`/api/links/${id}`, { method: 'DELETE' })
    setLinks((prev) => prev.filter((l) => l.id !== id))
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">收款链接管理</h1>
        <Link href="/links/new">
          <Button>创建收款链接</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>全部收款链接</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-gray-500 py-4 text-center">加载中...</p>
          ) : links.length === 0 ? (
            <p className="text-gray-500 py-4 text-center">
              暂无收款链接，点击上方按钮创建
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>标题</TableHead>
                  <TableHead>金额</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>支付记录</TableHead>
                  <TableHead>创建时间</TableHead>
                  <TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {links.map((link) => (
                  <TableRow key={link.id}>
                    <TableCell className="font-medium">{link.title}</TableCell>
                    <TableCell>¥{formatAmount(link.amount)}</TableCell>
                    <TableCell>
                      <Badge variant={link.isActive ? 'default' : 'secondary'}>
                        {link.isActive ? '启用' : '停用'}
                      </Badge>
                    </TableCell>
                    <TableCell>{link._count.records} 笔</TableCell>
                    <TableCell>{formatDate(link.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Link href={`/links/${link.id}`}>
                          <Button variant="outline" size="sm">
                            详情
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleActive(link.id, link.isActive)}
                        >
                          {link.isActive ? '停用' : '启用'}
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => deleteLink(link.id)}
                        >
                          删除
                        </Button>
                      </div>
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
