'use client'

import { useState, useRef, useEffect } from 'react'
import { Bot, Send, Download, FileJson, FileText, Trash2, Upload } from 'lucide-react'

interface Message {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface WorkflowOutput {
  workflow?: any
  documentation?: string
  instructions?: string
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'Selamat datang di n8n AI Workflow Architect! 🤖\n\nSaya akan membantu Anda membuat workflow n8n dengan mudah. Silakan deskripsikan workflow yang ingin Anda buat, atau gunakan perintah:\n\n• /create - Mulai membuat workflow baru\n• /help - Lihat panduan lengkap\n• /examples - Lihat contoh workflow',
      timestamp: new Date()
    }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [workflowOutput, setWorkflowOutput] = useState<WorkflowOutput>({})
  const [uploadedFile, setUploadedFile] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const content = event.target?.result as string
        setUploadedFile(content)
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `File "${file.name}" berhasil diunggah! Saya akan menganalisis konten ini untuk membuat workflow. Silakan berikan instruksi tambahan atau ketik "proses file" untuk melanjutkan.`,
          timestamp: new Date()
        }])
      }
      reader.readAsText(file)
    }
  }

  const handleSend = async () => {
    if (!input.trim()) return

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          uploadedFile
        })
      })

      const data = await response.json()

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.message,
        timestamp: new Date()
      }])

      if (data.workflow) {
        setWorkflowOutput({
          workflow: data.workflow,
          documentation: data.documentation,
          instructions: data.instructions
        })
      }

      if (uploadedFile && input.toLowerCase().includes('proses')) {
        setUploadedFile(null)
      }
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Maaf, terjadi kesalahan. Silakan coba lagi.',
        timestamp: new Date()
      }])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const clearChat = () => {
    setMessages([{
      role: 'assistant',
      content: 'Chat telah dibersihkan. Silakan mulai percakapan baru!',
      timestamp: new Date()
    }])
    setWorkflowOutput({})
    setUploadedFile(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6 border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-3 rounded-xl">
              <Bot className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                n8n AI Workflow Architect
              </h1>
              <p className="text-gray-600 mt-1">
                Asisten AI untuk membuat workflow n8n secara otomatis
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chat Area */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 flex flex-col h-[600px]">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                        msg.role === 'user'
                          ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      <div className="whitespace-pre-wrap text-sm leading-relaxed">
                        {msg.content}
                      </div>
                      <div className={`text-xs mt-2 ${msg.role === 'user' ? 'text-blue-100' : 'text-gray-500'}`}>
                        {msg.timestamp.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 rounded-2xl px-4 py-3">
                      <div className="flex gap-2">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="border-t border-gray-100 p-4">
                <div className="flex gap-2">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept=".json,.txt,.md"
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="p-3 rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors"
                    title="Upload file"
                  >
                    <Upload className="w-5 h-5 text-gray-600" />
                  </button>
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Ketik pesan atau gunakan /create, /help..."
                    className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={isLoading}
                  />
                  <button
                    onClick={handleSend}
                    disabled={isLoading || !input.trim()}
                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                  <button
                    onClick={clearChat}
                    className="p-3 rounded-xl bg-red-100 hover:bg-red-200 transition-colors"
                    title="Bersihkan chat"
                  >
                    <Trash2 className="w-5 h-5 text-red-600" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Output Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 h-[600px] overflow-y-auto">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Output Workflow</h2>

              {Object.keys(workflowOutput).length === 0 ? (
                <div className="text-center text-gray-400 mt-20">
                  <FileJson className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>Workflow akan muncul di sini setelah dibuat</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {workflowOutput.workflow && (
                    <div>
                      <button
                        onClick={() => downloadFile(
                          JSON.stringify(workflowOutput.workflow, null, 2),
                          'workflow.json',
                          'application/json'
                        )}
                        className="w-full flex items-center gap-3 p-4 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors border border-blue-200"
                      >
                        <FileJson className="w-6 h-6 text-blue-600" />
                        <div className="flex-1 text-left">
                          <div className="font-semibold text-gray-800">Workflow JSON</div>
                          <div className="text-sm text-gray-600">File workflow n8n</div>
                        </div>
                        <Download className="w-5 h-5 text-blue-600" />
                      </button>
                    </div>
                  )}

                  {workflowOutput.documentation && (
                    <div>
                      <button
                        onClick={() => downloadFile(
                          workflowOutput.documentation!,
                          'dokumentasi.md',
                          'text/markdown'
                        )}
                        className="w-full flex items-center gap-3 p-4 bg-green-50 hover:bg-green-100 rounded-xl transition-colors border border-green-200"
                      >
                        <FileText className="w-6 h-6 text-green-600" />
                        <div className="flex-1 text-left">
                          <div className="font-semibold text-gray-800">Dokumentasi</div>
                          <div className="text-sm text-gray-600">Dokumentasi teknis</div>
                        </div>
                        <Download className="w-5 h-5 text-green-600" />
                      </button>
                    </div>
                  )}

                  {workflowOutput.instructions && (
                    <div>
                      <button
                        onClick={() => downloadFile(
                          workflowOutput.instructions!,
                          'instruksi.md',
                          'text/markdown'
                        )}
                        className="w-full flex items-center gap-3 p-4 bg-purple-50 hover:bg-purple-100 rounded-xl transition-colors border border-purple-200"
                      >
                        <FileText className="w-6 h-6 text-purple-600" />
                        <div className="flex-1 text-left">
                          <div className="font-semibold text-gray-800">Instruksi Penggunaan</div>
                          <div className="text-sm text-gray-600">Panduan setup</div>
                        </div>
                        <Download className="w-5 h-5 text-purple-600" />
                      </button>
                    </div>
                  )}

                  {workflowOutput.workflow && (
                    <div className="mt-6 p-4 bg-gray-50 rounded-xl">
                      <h3 className="font-semibold text-gray-800 mb-2">Preview</h3>
                      <pre className="text-xs overflow-x-auto bg-white p-3 rounded border border-gray-200">
                        {JSON.stringify(workflowOutput.workflow, null, 2).substring(0, 500)}...
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Commands */}
        <div className="mt-6 bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
          <h3 className="font-bold text-gray-800 mb-4">Perintah Cepat</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { cmd: '/create', desc: 'Buat workflow baru' },
              { cmd: '/help', desc: 'Bantuan lengkap' },
              { cmd: '/examples', desc: 'Lihat contoh' },
              { cmd: '/guide', desc: 'Panduan n8n' }
            ].map((item) => (
              <button
                key={item.cmd}
                onClick={() => setInput(item.cmd)}
                className="p-3 bg-gradient-to-r from-blue-50 to-purple-50 hover:from-blue-100 hover:to-purple-100 rounded-xl border border-gray-200 transition-colors text-left"
              >
                <div className="font-mono text-sm font-semibold text-blue-600">{item.cmd}</div>
                <div className="text-xs text-gray-600 mt-1">{item.desc}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
