import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyNotify } from '@/lib/alipay'

export async function POST(request: Request) {
  const formData = await request.formData()
  const params: Record<string, string> = {}
  formData.forEach((value, key) => {
    params[key] = value.toString()
  })

  const isValid = verifyNotify(params)
  if (!isValid) {
    return new NextResponse('fail', { status: 400 })
  }

  const { out_trade_no, trade_no, trade_status } = params

  if (trade_status === 'TRADE_SUCCESS' || trade_status === 'TRADE_FINISHED') {
    await prisma.paymentRecord.update({
      where: { outTradeNo: out_trade_no },
      data: {
        tradeNo: trade_no,
        status: 'PAID',
        paidAt: new Date(),
      },
    })
  } else if (trade_status === 'TRADE_CLOSED') {
    await prisma.paymentRecord.update({
      where: { outTradeNo: out_trade_no },
      data: {
        tradeNo: trade_no,
        status: 'CLOSED',
      },
    })
  }

  return new NextResponse('success')
}
