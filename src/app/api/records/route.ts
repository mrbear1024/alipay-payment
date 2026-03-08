import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const url = new URL(request.url)
  const linkId = url.searchParams.get('linkId')

  const where = linkId ? { linkId } : {}

  const records = await prisma.paymentRecord.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { link: { select: { title: true } } },
  })

  return NextResponse.json(records)
}
