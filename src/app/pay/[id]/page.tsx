'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatAmount } from '@/lib/utils'

interface FormField {
  name: string
  label: string
  type: string
  required: boolean
}

interface PaymentLink {
  id: string
  title: string
  description: string | null
  amount: string
  formFields: FormField[]
  isActive: boolean
}

export default function PayPage() {
  const params = useParams()
  const [link, setLink] = useState<PaymentLink | null>(null)
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`/api/links/${params.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setError(data.error)
        } else {
          setLink(data)
          const initial: Record<string, string> = {}
          ;(data.formFields as FormField[]).forEach((f: FormField) => {
            initial[f.name] = ''
          })
          setFormData(initial)
        }
        setLoading(false)
      })
  }, [params.id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!link) return

    const fields = link.formFields as FormField[]
    for (const field of fields) {
      if (field.required && !formData[field.name]) {
        setError(`请填写${field.label}`)
        return
      }
    }

    setSubmitting(true)
    setError('')

    try {
      const res = await fetch('/api/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          linkId: link.id,
          userInfo: formData,
        }),
      })
      const data = await res.json()
      if (data.error) {
        setError(data.error)
        return
      }
      if (data.payUrl) {
        window.location.href = data.payUrl
      }
    } catch {
      setError('提交失败，请重试')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">加载中...</p>
      </div>
    )
  }

  if (error && !link) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <p className="text-red-500">{error}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!link) return null

  if (!link.isActive) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <p className="text-gray-500">该收款链接已停用</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const inputType = (type: string) => {
    if (type === 'phone') return 'tel'
    return type
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-xl">{link.title}</CardTitle>
          {link.description && (
            <p className="text-gray-500 text-sm mt-1">{link.description}</p>
          )}
          <p className="text-3xl font-bold text-blue-600 mt-4">
            ¥{formatAmount(link.amount)}
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {(link.formFields as FormField[]).map((field) => (
              <div key={field.name}>
                <Label htmlFor={field.name}>
                  {field.label}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                </Label>
                <Input
                  id={field.name}
                  type={inputType(field.type)}
                  value={formData[field.name] || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, [field.name]: e.target.value })
                  }
                  required={field.required}
                  placeholder={`请输入${field.label}`}
                />
              </div>
            ))}

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <Button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700"
              disabled={submitting}
            >
              {submitting ? '提交中...' : `支付 ¥${formatAmount(link.amount)}`}
            </Button>

            <p className="text-xs text-gray-400 text-center">
              支付由支付宝安全处理
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
