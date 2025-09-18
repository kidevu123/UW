'use client'
export default function Chat() {
  const voce = process.env.NEXT_PUBLIC_VOCECHAT || '/vocechat'
  return (
    <main className="bg-white rounded-2xl p-2 shadow">
      <iframe
        title="VoceChat"
        src={voce}
        className="w-full h-[80vh] rounded-xl border"
      />
      <p className="sr-only">Embedded private chat for two users.</p>
    </main>
  )
}
