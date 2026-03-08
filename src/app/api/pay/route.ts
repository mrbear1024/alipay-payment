import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createPagePay, createWapPay } from '@/lib/alipay'
import { generateOutTradeNo, formatAmount } from '@/lib/utils'

export async function POST(request: Request) {
  const body = await request.json()
  const { linkId, userInfo } = body

  if (!linkId) {
    return NextResponse.json({ error: '缺少收款链接ID' }, { status: 400 })
  }

  const link = await prisma.paymentLink.findUnique({ where: { id: linkId } })
  if (!link) {
    return NextResponse.json({ error: '收款链接不存在' }, { status: 404 })
  }
  if (!link.isActive) {
    return NextResponse.json({ error: '该收款链接已停用' }, { status: 400 })
  }

  const outTradeNo = generateOutTradeNo()
  await prisma.paymentRecord.create({
    data: {
      linkId,
      outTradeNo,
      amount: link.amount,
      userInfo: userInfo || {},
    },
  })

  const ua = request.headers.get('user-agent') || ''
  const isMobile = /mobile|android|iphone|ipad/i.test(ua)

  const payParams = {
    outTradeNo,
    totalAmount: formatAmount(Number(link.amount)),
    subject: link.title,
    body: link.description || '',
  }

  const payUrl = isMobile
    ? await createWapPay(payParams)
    : await createPagePay(payParams)

  return NextResponse.json({ payUrl, outTradeNo })
}
