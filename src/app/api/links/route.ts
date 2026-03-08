import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const links = await prisma.paymentLink.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { records: true } },
    },
  })
  return NextResponse.json(links)
}

export async function POST(request: Request) {
  const body = await request.json()
  const { title, description, amount, formFields } = body

  if (!title || !amount) {
    return NextResponse.json({ error: '标题和金额为必填项' }, { status: 400 })
  }

  const link = await prisma.paymentLink.create({
    data: {
      title,
      description: description || null,
      amount: parseFloat(amount),
      formFields: formFields || [],
    },
  })

  return NextResponse.json(link, { status: 201 })
}
