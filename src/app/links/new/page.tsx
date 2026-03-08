'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface FormField {
  name: string
  label: string
  type: 'text' | 'email' | 'phone' | 'number'
  required: boolean
}

export default function NewLinkPage() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [formFields, setFormFields] = useState<FormField[]>([
    { name: 'name', label: '姓名', type: 'text', required: true },
    { name: 'phone', label: '手机号', type: 'phone', required: true },
  ])
  const [submitting, setSubmitting] = useState(false)

  const addField = () => {
    setFormFields([
      ...formFields,
      { name: '', label: '', type: 'text', required: false },
    ])
  }

  const removeField = (index: number) => {
    setFormFields(formFields.filter((_, i) => i !== index))
  }

  const updateField = (index: number, updates: Partial<FormField>) => {
    setFormFields(
      formFields.map((f, i) => (i === index ? { ...f, ...updates } : f))
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !amount) return

    setSubmitting(true)
    try {
      const res = await fetch('/api/links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          amount,
          formFields: formFields.filter((f) => f.name && f.label),
        }),
      })
      if (res.ok) {
        router.push('/')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="mb-6">
        <Link href="/" className="text-blue-600 hover:underline text-sm">
          &larr; 返回列表
        </Link>
        <h1 className="text-2xl font-bold mt-2">创建收款链接</h1>
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>基本信息</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="title">收款标题 *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例：课程报名费"
                required
              />
            </div>
            <div>
              <Label htmlFor="amount">金额（元）*</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="例：99.00"
                required
              />
            </div>
            <div>
              <Label htmlFor="description">描述说明</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="收款说明（可选）"
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>自定义表单字段</span>
              <Button type="button" variant="outline" size="sm" onClick={addField}>
                添加字段
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {formFields.map((field, index) => (
              <div
                key={index}
                className="flex items-end gap-3 p-3 border rounded-lg"
              >
                <div className="flex-1">
                  <Label>字段名</Label>
                  <Input
                    value={field.name}
                    onChange={(e) => updateField(index, { name: e.target.value })}
                    placeholder="name"
                  />
                </div>
                <div className="flex-1">
                  <Label>显示标签</Label>
                  <Input
                    value={field.label}
                    onChange={(e) => updateField(index, { label: e.target.value })}
                    placeholder="姓名"
                  />
                </div>
                <div className="w-28">
                  <Label>类型</Label>
                  <select
                    className="w-full h-9 rounded-md border px-3 text-sm"
                    value={field.type}
                    onChange={(e) =>
                      updateField(index, {
                        type: e.target.value as FormField['type'],
                      })
                    }
                  >
                    <option value="text">文本</option>
                    <option value="email">邮箱</option>
                    <option value="phone">手机号</option>
                    <option value="number">数字</option>
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-sm flex items-center gap-1">
                    <input
                      type="checkbox"
                      checked={field.required}
                      onChange={(e) =>
                        updateField(index, { required: e.target.checked })
                      }
                    />
                    必填
                  </label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeField(index)}
                  >
                    删除
                  </Button>
                </div>
              </div>
            ))}
            {formFields.length === 0 && (
              <p className="text-gray-500 text-sm text-center py-2">
                暂无自定义字段，用户支付时无需填写额外信息
              </p>
            )}
          </CardContent>
        </Card>

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? '创建中...' : '创建收款链接'}
        </Button>
      </form>
    </div>
  )
}
