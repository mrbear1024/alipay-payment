import { AlipaySdk } from 'alipay-sdk'

const alipaySdk = new AlipaySdk({
  appId: process.env.ALIPAY_APP_ID!,
  privateKey: process.env.ALIPAY_PRIVATE_KEY!,
  alipayPublicKey: process.env.ALIPAY_PUBLIC_KEY!,
  signType: 'RSA2',
})

export interface PayParams {
  outTradeNo: string
  totalAmount: string
  subject: string
  body?: string
}

export async function createPagePay(params: PayParams): Promise<string> {
  const result = alipaySdk.pageExec('alipay.trade.page.pay', {
    method: 'GET',
    notify_url: `${process.env.NEXT_PUBLIC_BASE_URL}/api/alipay/notify`,
    return_url: `${process.env.NEXT_PUBLIC_BASE_URL}/api/alipay/return`,
    bizContent: {
      out_trade_no: params.outTradeNo,
      total_amount: params.totalAmount,
      subject: params.subject,
      body: params.body || '',
      product_code: 'FAST_INSTANT_TRADE_PAY',
    },
  })
  return result as string
}

export async function createWapPay(params: PayParams): Promise<string> {
  const result = alipaySdk.pageExec('alipay.trade.wap.pay', {
    method: 'GET',
    notify_url: `${process.env.NEXT_PUBLIC_BASE_URL}/api/alipay/notify`,
    return_url: `${process.env.NEXT_PUBLIC_BASE_URL}/api/alipay/return`,
    bizContent: {
      out_trade_no: params.outTradeNo,
      total_amount: params.totalAmount,
      subject: params.subject,
      body: params.body || '',
      product_code: 'QUICK_WAP_WAY',
    },
  })
  return result as string
}

export function verifyNotify(params: Record<string, string>): boolean {
  return alipaySdk.checkNotifySign(params)
}

export { alipaySdk }
