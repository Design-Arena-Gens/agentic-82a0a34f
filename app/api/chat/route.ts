import { NextRequest, NextResponse } from 'next/server'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

const SYSTEM_PROMPT = `Anda adalah asisten AI khusus untuk membantu membuat workflow n8n. Anda ahli dalam:
1. Memahami kebutuhan workflow dari deskripsi pengguna
2. Membuat file JSON workflow n8n yang valid
3. Menulis dokumentasi teknis yang jelas
4. Memberikan instruksi penggunaan yang mudah dipahami

Ketika pengguna meminta workflow, Anda harus:
- Mengajukan pertanyaan klarifikasi jika perlu
- Membuat workflow JSON yang sesuai dengan standar n8n
- Menyediakan dokumentasi lengkap
- Memberikan instruksi setup yang detail

Format output untuk workflow lengkap:
---WORKFLOW_START---
{JSON workflow n8n}
---WORKFLOW_END---
---DOCUMENTATION_START---
{Dokumentasi teknis dalam markdown}
---DOCUMENTATION_END---
---INSTRUCTIONS_START---
{Instruksi penggunaan dalam markdown}
---INSTRUCTIONS_END---`

const commands: { [key: string]: string } = {
  '/create': `Mari kita buat workflow baru! Saya akan memandu Anda dengan beberapa pertanyaan:

1. **Trigger**: Apa yang akan memulai workflow ini?
   - Webhook (HTTP request)
   - Schedule (cron job)
   - Manual trigger
   - Email
   - Lainnya?

2. **Tujuan**: Apa yang ingin dicapai workflow ini?

3. **Integrasi**: Layanan apa saja yang akan digunakan?

Silakan jawab pertanyaan-pertanyaan di atas, atau deskripsikan workflow yang Anda inginkan secara lengkap.`,

  '/help': `**Panduan n8n AI Workflow Architect**

**Cara Menggunakan:**
1. Deskripsikan workflow yang Anda inginkan
2. AI akan memandu Anda dengan pertanyaan
3. Setelah informasi lengkap, AI akan membuat:
   - File JSON workflow n8n
   - Dokumentasi teknis
   - Instruksi penggunaan

**Perintah Tersedia:**
- /create - Mulai membuat workflow dengan panduan
- /help - Tampilkan panduan ini
- /examples - Lihat contoh workflow
- /guide - Panduan dasar n8n

**Fitur:**
- Upload file untuk analisis workflow
- Mode interaktif dengan pertanyaan terpandu
- Download file JSON, dokumentasi, dan instruksi
- Memori percakapan untuk konteks workflow

**Tips:**
- Semakin detail deskripsi Anda, semakin baik hasil workflow
- Anda bisa mengupload file JSON workflow untuk modifikasi
- Gunakan bahasa natural, AI akan memahami kebutuhan Anda`,

  '/examples': `**Contoh Workflow n8n**

**1. Email Notification System**
Trigger: Webhook → Filter data → Send email
Kasus: Notifikasi otomatis saat ada order baru

**2. Social Media Auto-Post**
Trigger: Schedule → Fetch content → Post to multiple platforms
Kasus: Posting konten terjadwal ke Twitter, Facebook, LinkedIn

**3. Data Sync Workflow**
Trigger: Webhook → Transform data → Update database
Kasus: Sinkronisasi data antara aplikasi

**4. Customer Support Automation**
Trigger: Email → Analyze content → Create ticket → Send confirmation
Kasus: Otomasi tiket support dari email

**5. Report Generation**
Trigger: Schedule → Fetch data → Generate report → Send to Slack
Kasus: Laporan harian otomatis

Ingin membuat salah satu dari contoh di atas? Atau workflow kustom Anda sendiri?`,

  '/guide': `**Panduan Dasar n8n**

**Apa itu n8n?**
n8n adalah platform workflow automation open-source yang memungkinkan Anda menghubungkan berbagai aplikasi dan layanan.

**Konsep Dasar:**

1. **Nodes**: Blok building workflow
   - Trigger nodes: Memulai workflow
   - Regular nodes: Melakukan aksi
   - Logic nodes: Kontrol alur

2. **Connections**: Menghubungkan nodes
   - Main connection: Alur data utama
   - Error connection: Handling error

3. **Expressions**: Manipulasi data
   - {{ $json.field }}: Akses data
   - {{ $now }}: Tanggal/waktu saat ini

4. **Credentials**: Autentikasi
   - API keys
   - OAuth
   - Basic auth

**Best Practices:**
- Gunakan error handling
- Set timeout yang sesuai
- Log untuk debugging
- Test sebelum production

Siap membuat workflow Anda?`
}

function parseWorkflowOutput(text: string) {
  const workflowMatch = text.match(/---WORKFLOW_START---([\s\S]*?)---WORKFLOW_END---/)
  const docMatch = text.match(/---DOCUMENTATION_START---([\s\S]*?)---DOCUMENTATION_END---/)
  const instrMatch = text.match(/---INSTRUCTIONS_START---([\s\S]*?)---INSTRUCTIONS_END---/)

  return {
    workflow: workflowMatch ? JSON.parse(workflowMatch[1].trim()) : null,
    documentation: docMatch ? docMatch[1].trim() : null,
    instructions: instrMatch ? instrMatch[1].trim() : null
  }
}

interface WorkflowNode {
  parameters: any
  id: string
  name: string
  type: string
  typeVersion: number
  position: number[]
}

interface Workflow {
  name: string
  nodes: WorkflowNode[]
  connections: { [key: string]: any }
  active: boolean
  settings: any
  id: string
}

function generateWorkflow(userRequest: string, context: Message[]): Workflow {
  // Simulate AI workflow generation based on request
  const workflowId = Math.random().toString(36).substring(7)

  // Extract key information from request
  const needsWebhook = userRequest.toLowerCase().includes('webhook') || userRequest.toLowerCase().includes('http')
  const needsSchedule = userRequest.toLowerCase().includes('schedule') || userRequest.toLowerCase().includes('cron')
  const needsEmail = userRequest.toLowerCase().includes('email')
  const needsSlack = userRequest.toLowerCase().includes('slack')

  const workflow: Workflow = {
    name: "Generated Workflow",
    nodes: [],
    connections: {},
    active: false,
    settings: {},
    id: workflowId
  }

  let nodeId = 0

  // Add trigger node
  if (needsWebhook) {
    workflow.nodes.push({
      parameters: {
        path: `/${workflowId}`,
        method: "POST"
      },
      id: `node-${nodeId}`,
      name: "Webhook",
      type: "n8n-nodes-base.webhook",
      typeVersion: 1,
      position: [250, 300]
    })
    nodeId++
  } else if (needsSchedule) {
    workflow.nodes.push({
      parameters: {
        rule: {
          interval: [{ field: "hours", hoursInterval: 1 }]
        }
      },
      id: `node-${nodeId}`,
      name: "Schedule Trigger",
      type: "n8n-nodes-base.scheduleTrigger",
      typeVersion: 1,
      position: [250, 300]
    })
    nodeId++
  } else {
    workflow.nodes.push({
      parameters: {},
      id: `node-${nodeId}`,
      name: "Manual Trigger",
      type: "n8n-nodes-base.manualTrigger",
      typeVersion: 1,
      position: [250, 300]
    })
    nodeId++
  }

  // Add processing nodes based on needs
  if (needsEmail) {
    workflow.nodes.push({
      parameters: {
        fromEmail: "noreply@example.com",
        toEmail: "={{ $json.email }}",
        subject: "Notification",
        text: "={{ $json.message }}"
      },
      id: `node-${nodeId}`,
      name: "Send Email",
      type: "n8n-nodes-base.emailSend",
      typeVersion: 2,
      position: [450, 300]
    })
    nodeId++
  }

  if (needsSlack) {
    workflow.nodes.push({
      parameters: {
        channel: "general",
        text: "={{ $json.message }}"
      },
      id: `node-${nodeId}`,
      name: "Slack",
      type: "n8n-nodes-base.slack",
      typeVersion: 1,
      position: [650, 300]
    })
    nodeId++
  }

  // Add connections
  for (let i = 0; i < workflow.nodes.length - 1; i++) {
    workflow.connections[workflow.nodes[i].name] = {
      main: [[{ node: workflow.nodes[i + 1].name, type: "main", index: 0 }]]
    }
  }

  return workflow
}

function generateDocumentation(workflow: any, userRequest: string): string {
  return `# Dokumentasi Workflow n8n

## Ringkasan
Workflow ini dibuat berdasarkan permintaan: "${userRequest}"

## Struktur Workflow

### Nodes
${workflow.nodes.map((node: any, idx: number) => `
${idx + 1}. **${node.name}** (${node.type})
   - Posisi: [${node.position.join(', ')}]
   - Parameter: ${JSON.stringify(node.parameters, null, 2)}
`).join('\n')}

### Connections
${Object.entries(workflow.connections).map(([from, to]: [string, any]) => `
- ${from} → ${to.main[0].map((t: any) => t.node).join(', ')}
`).join('\n')}

## Konfigurasi

### Credentials Required
Pastikan Anda telah mengkonfigurasi credential yang diperlukan:
${workflow.nodes.map((node: any) => {
  if (node.type.includes('email')) return '- Email credentials'
  if (node.type.includes('slack')) return '- Slack credentials'
  return null
}).filter(Boolean).join('\n')}

### Environment Variables
Tidak ada environment variable yang diperlukan untuk workflow ini.

## Catatan
- Workflow ini dalam status inactive secara default
- Aktifkan workflow setelah semua konfigurasi selesai
- Test workflow di mode manual sebelum mengaktifkan trigger

## Troubleshooting
- Periksa credential jika ada error autentikasi
- Pastikan webhook path unik jika menggunakan webhook
- Monitor execution log untuk debugging
`
}

function generateInstructions(workflow: any): string {
  const hasWebhook = workflow.nodes.some((n: any) => n.type.includes('webhook'))
  const hasSchedule = workflow.nodes.some((n: any) => n.type.includes('schedule'))
  const hasEmail = workflow.nodes.some((n: any) => n.type.includes('email'))
  const hasSlack = workflow.nodes.some((n: any) => n.type.includes('slack'))

  return `# Instruksi Penggunaan Workflow

## Setup Awal

### 1. Import Workflow
1. Buka n8n dashboard Anda
2. Klik "Import from File" atau "Import from URL"
3. Upload file \`workflow.json\` yang telah di-download
4. Workflow akan muncul di daftar workflow Anda

### 2. Konfigurasi Credentials

${hasEmail ? `
**Email Credentials:**
1. Pergi ke Settings → Credentials
2. Tambah credential baru → Email
3. Isi SMTP settings:
   - Host: smtp.gmail.com (atau provider Anda)
   - Port: 587
   - User: email@example.com
   - Password: your-password
4. Save credential
5. Di workflow, pilih email credential yang baru dibuat
` : ''}

${hasSlack ? `
**Slack Credentials:**
1. Buat Slack App di api.slack.com/apps
2. Enable Incoming Webhooks
3. Copy Webhook URL
4. Di n8n, tambah Slack credential
5. Paste Webhook URL
6. Save dan assign ke node Slack
` : ''}

### 3. Konfigurasi Workflow

${hasWebhook ? `
**Webhook Setup:**
1. Buka node Webhook
2. Copy Production URL
3. Set method (GET/POST) sesuai kebutuhan
4. Test dengan tool seperti Postman atau curl
` : ''}

${hasSchedule ? `
**Schedule Setup:**
1. Buka node Schedule Trigger
2. Set interval yang diinginkan:
   - Hours: Setiap X jam
   - Days: Hari tertentu
   - Cron: Expression kustom
3. Save changes
` : ''}

### 4. Testing

1. **Test Manual:**
   - Klik "Execute Workflow" untuk test manual
   - Periksa output setiap node
   - Pastikan semua node berjalan sukses

2. **Test Trigger:**
${hasWebhook ? '   - Kirim request ke webhook URL\n' : ''}
${hasSchedule ? '   - Tunggu scheduled time atau force trigger\n' : ''}
   - Monitor execution di workflow history
   - Check error logs jika ada masalah

### 5. Aktivasi

1. Pastikan semua test berhasil
2. Toggle workflow status ke "Active"
3. Workflow akan mulai berjalan otomatis
4. Monitor executions di dashboard

## Maintenance

### Monitoring
- Periksa execution history secara berkala
- Set up error notifications jika perlu
- Review logs untuk optimasi

### Updates
- Backup workflow sebelum update
- Test di environment staging jika ada
- Update credential saat expired

## Support
Jika mengalami masalah:
1. Check n8n documentation: https://docs.n8n.io
2. Review error messages di execution logs
3. Konsultasi dengan tim atau community n8n

---
Generated by n8n AI Workflow Architect
`
}

export async function POST(request: NextRequest) {
  try {
    const { messages, uploadedFile } = await request.json()
    const lastMessage = messages[messages.length - 1]
    const userInput = lastMessage.content.trim()

    // Check for commands
    if (userInput.startsWith('/')) {
      const command = userInput.split(' ')[0]
      if (commands[command]) {
        return NextResponse.json({ message: commands[command] })
      }
    }

    // Check if user wants to create workflow
    const createKeywords = ['buat', 'create', 'buatkan', 'generate', 'proses file']
    const shouldCreateWorkflow = createKeywords.some(keyword =>
      userInput.toLowerCase().includes(keyword)
    )

    if (shouldCreateWorkflow && (userInput.length > 30 || uploadedFile)) {
      // Generate workflow
      const context = userInput + (uploadedFile ? `\n\nFile content: ${uploadedFile}` : '')
      const workflow = generateWorkflow(context, messages)
      const documentation = generateDocumentation(workflow, userInput)
      const instructions = generateInstructions(workflow)

      const response = `Workflow berhasil dibuat! 🎉

Saya telah membuat workflow berdasarkan permintaan Anda dengan komponen berikut:
${workflow.nodes.map((n: any) => `• ${n.name}`).join('\n')}

Anda dapat mendownload tiga file di panel sebelah kanan:
1. **workflow.json** - File workflow untuk di-import ke n8n
2. **dokumentasi.md** - Dokumentasi teknis lengkap
3. **instruksi.md** - Panduan setup dan penggunaan

Apakah ada yang ingin Anda ubah atau tambahkan?`

      return NextResponse.json({
        message: response,
        workflow,
        documentation,
        instructions
      })
    }

    // Interactive conversation
    const lowerInput = userInput.toLowerCase()

    if (lowerInput.includes('webhook')) {
      return NextResponse.json({
        message: `Baik, workflow akan menggunakan **Webhook** sebagai trigger.

Untuk webhook, saya perlu informasi:
1. **Method**: GET atau POST?
2. **Data yang diterima**: Format data apa yang akan di-POST?
3. **Aksi selanjutnya**: Setelah menerima webhook, apa yang harus dilakukan?
   - Kirim email?
   - Post ke Slack?
   - Simpan ke database?
   - Panggil API lain?

Silakan berikan detail ini atau langsung deskripsikan seluruh alur workflow.`
      })
    }

    if (lowerInput.includes('schedule') || lowerInput.includes('cron')) {
      return NextResponse.json({
        message: `Baik, workflow akan menggunakan **Schedule** sebagai trigger.

Untuk schedule, saya perlu informasi:
1. **Frekuensi**:
   - Setiap X menit/jam?
   - Hari tertentu?
   - Custom cron expression?
2. **Aksi yang dilakukan**: Saat schedule berjalan, apa yang harus dilakukan?
   - Fetch data dari API?
   - Generate report?
   - Kirim notifikasi?

Silakan berikan detail ini atau deskripsikan seluruh alur workflow.`
      })
    }

    if (lowerInput.includes('email')) {
      return NextResponse.json({
        message: `Workflow akan menggunakan **Email**.

Detail yang saya butuhkan:
1. **Kapan email dikirim?** (trigger atau sebagai action?)
2. **Ke siapa email dikirim?**
3. **Isi email**: Subject dan body
4. **Dynamic content?** Apakah perlu data dari step sebelumnya?

Berikan informasi ini atau deskripsikan workflow lengkapnya.`
      })
    }

    // Default response
    return NextResponse.json({
      message: `Terima kasih atas informasinya. Untuk membuat workflow yang optimal, saya perlu memahami:

1. **Trigger** - Apa yang memulai workflow?
2. **Proses** - Langkah-langkah yang dilakukan
3. **Output** - Hasil akhir yang diinginkan

Anda bisa:
- Ketik \`/create\` untuk panduan terstruktur
- Atau deskripsikan workflow Anda secara lengkap

Contoh deskripsi yang baik:
"Buat workflow yang menerima webhook POST dengan data order, lalu kirim notifikasi ke Slack channel #orders dan email ke admin@example.com"

Bagaimana workflow yang Anda inginkan?`
    })

  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json(
      { message: 'Terjadi kesalahan dalam memproses permintaan Anda.' },
      { status: 500 }
    )
  }
}
