'use client';

import { useState, useRef, useEffect } from 'react';

type Message = { role: 'user' | 'assistant'; content: string };

export default function AIPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Halo! Saya Asisten AI MBG Finance. Ada yang bisa saya bantu hari ini?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll ke bawah
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMessage] })
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error);

      setMessages(prev => [...prev, { role: 'assistant', content: data.result }]);
    } catch (error: any) {
      setMessages(prev => [...prev, { role: 'assistant', content: `❌ Error: ${error.message || 'Gagal terhubung ke AI'}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)', maxWidth: '900px', margin: '0 auto' }}>
      <div className="content-header">
        <div>
          <h1 className="page-title">Asisten AI</h1>
          <p className="page-subtitle">Powered by 9router</p>
        </div>
      </div>

      <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
        {/* Area Pesan */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 'var(--sp-6)', display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
          {messages.map((msg, idx) => (
            <div key={idx} style={{
              alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '80%',
              display: 'flex',
              gap: 'var(--sp-3)',
              flexDirection: msg.role === 'user' ? 'row-reverse' : 'row'
            }}>
              {/* Avatar */}
              <div style={{
                width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                background: msg.role === 'user' ? 'var(--color-primary)' : 'var(--gradient-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold'
              }}>
                {msg.role === 'user' ? 'U' : 'AI'}
              </div>

              {/* Bubble Chat */}
              <div style={{
                padding: 'var(--sp-3) var(--sp-4)',
                borderRadius: '16px',
                borderTopRightRadius: msg.role === 'user' ? 4 : 16,
                borderTopLeftRadius: msg.role === 'assistant' ? 4 : 16,
                background: msg.role === 'user' ? 'var(--color-primary-light)' : '#F1F5F9',
                color: msg.role === 'user' ? 'var(--color-primary)' : '#334155',
                fontSize: '15px',
                lineHeight: 1.5,
                boxShadow: '0 2px 5px rgba(0,0,0,0.02)'
              }}>
                {msg.content}
              </div>
            </div>
          ))}
          {isLoading && (
            <div style={{ alignSelf: 'flex-start', display: 'flex', gap: 'var(--sp-3)' }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>AI</div>
              <div style={{ padding: 'var(--sp-3) var(--sp-4)', borderRadius: '16px', background: '#F1F5F9', color: '#64748B' }}>
                Sedang mengetik...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Area Input */}
        <div style={{ padding: 'var(--sp-4)', borderTop: '1px solid var(--color-gray-200)', background: 'white' }}>
          <form
            onSubmit={e => { e.preventDefault(); sendMessage(); }}
            style={{ display: 'flex', gap: 'var(--sp-3)' }}
          >
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Tanya sesuatu kepada AI..."
              className="input-field"
              style={{ flex: 1, borderRadius: '99px', padding: '12px 20px' }}
              disabled={isLoading}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading || !input.trim()}
              style={{ borderRadius: '99px', padding: '0 24px' }}
            >
              Kirim
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
