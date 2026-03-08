import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const url = new URL(request.url)
  const outTradeNo = url.searchParams.get('out_trade_no') || ''

  return NextResponse.redirect(
    new URL(`/pay/result?out_trade_no=${outTradeNo}`, process.env.NEXT_PUBLIC_BASE_URL!)
  )
}
