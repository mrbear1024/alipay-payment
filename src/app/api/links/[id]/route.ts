import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const link = await prisma.paymentLink.findUnique({
    where: { id },
    include: {
      records: { orderBy: { createdAt: 'desc' } },
    },
  })

  if (!link) {
    return NextResponse.json({ error: '收款链接不存在' }, { status: 404 })
  }

  return NextResponse.json(link)
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()
  const { title, description, amount, formFields, isActive } = body

  const link = await prisma.paymentLink.update({
    where: { id },
    data: {
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(amount !== undefined && { amount: parseFloat(amount) }),
      ...(formFields !== undefined && { formFields }),
      ...(isActive !== undefined && { isActive }),
    },
  })

  return NextResponse.json(link)
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  await prisma.paymentLink.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
