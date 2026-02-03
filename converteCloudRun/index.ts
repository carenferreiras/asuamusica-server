import express from "express"
import fetch from "node-fetch"
import fs from "fs"
import { pipeline } from "stream/promises"
import { exec } from "child_process"
import crypto from "crypto"
import { Storage } from "@google-cloud/storage"

const app = express()
app.use(express.json())

// Configurações
const MAX_FILE_SIZE_MB = 50
const ALLOWED_DOMAINS = ["meusite.com", "cdn.meusite.com"]
const PREVIEW_DURATION = 30 // segundos

// Inicializar Cloud Storage
const storage = new Storage()
const bucketName = process.env.STORAGE_BUCKET || "giftune-audios"
const bucket = storage.bucket(bucketName)

function isAllowedUrl(url) {
  try {
    const parsed = new URL(url)
    return parsed.protocol === "https:"
  } catch {
    return false
  }
}

async function uploadToStorage(
  filePath: string,
  destination: string,
): Promise<string> {
  await bucket.upload(filePath, {
    destination,
    metadata: {
      contentType: destination.endsWith(".mp3") ? "audio/mpeg" : "audio/wav",
    },
  })

  const file = bucket.file(destination)
  await file.makePublic()

  return `https://storage.googleapis.com/${bucketName}/${destination}`
}

app.post("/convert", async (req, res) => {
  const { url } = req.body

  if (!url || !isAllowedUrl(url)) {
    return res.status(400).json({ error: "URL inválida ou não permitida" })
  }

  const id = crypto.randomUUID()
  const inputPath = `/tmp/input-${id}.mp3`
  const outputPath = `/tmp/output-${id}.wav`
  const previewPath = `/tmp/preview-${id}.mp3`

  try {
    // 1️⃣ Download com streaming + limite de tamanho
    const response = await fetch(url, { timeout: 15000 })

    if (!response.ok || !response.body) {
      throw new Error("Falha ao baixar o arquivo")
    }

    const contentLength = response.headers.get("content-length")
    if (contentLength && contentLength / 1024 / 1024 > MAX_FILE_SIZE_MB) {
      throw new Error("Arquivo muito grande")
    }

    let downloadedBytes = 0
    const writeStream = fs.createWriteStream(inputPath)

    response.body.on("data", (chunk) => {
      downloadedBytes += chunk.length
      if (downloadedBytes > MAX_FILE_SIZE_MB * 1024 * 1024) {
        response.body.destroy()
        throw new Error("Limite de tamanho excedido")
      }
    })

    await pipeline(response.body, writeStream)

    // 2️⃣ Gerar preview (primeiros 30 segundos)
    await new Promise((resolve, reject) => {
      exec(
        `ffmpeg -y -i "${inputPath}" -t ${PREVIEW_DURATION} -acodec copy "${previewPath}"`,
        (err) => (err ? reject(err) : resolve(null)),
      )
    })

    // 3️⃣ Converter para WAV
    await new Promise((resolve, reject) => {
      exec(`ffmpeg -y -i "${inputPath}" "${outputPath}"`, (err) =>
        err ? reject(err) : resolve(null),
      )
    })

    // 4️⃣ Upload para Cloud Storage
    const timestamp = Date.now()
    const originalUrl = await uploadToStorage(
      inputPath,
      `originals/${timestamp}-${id}.mp3`,
    )
    const previewUrl = await uploadToStorage(
      previewPath,
      `previews/${timestamp}-${id}.mp3`,
    )
    const wavUrl = await uploadToStorage(
      outputPath,
      `processed/${timestamp}-${id}.wav`,
    )

    // 5️⃣ Retorno
    const stats = fs.statSync(outputPath)

    res.json({
      success: true,
      files: {
        original: originalUrl,
        preview: previewUrl,
        wav: wavUrl,
      },
      metadata: {
        outputSizeMB: (stats.size / 1024 / 1024).toFixed(2),
        previewDuration: PREVIEW_DURATION,
      },
      message: "Conversão concluída com sucesso",
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({
      error: "Erro ao processar áudio",
      details: err.message,
    })
  } finally {
    // 6️⃣ Limpeza
    fs.existsSync(inputPath) && fs.unlinkSync(inputPath)
    fs.existsSync(outputPath) && fs.unlinkSync(outputPath)
    fs.existsSync(previewPath) && fs.unlinkSync(previewPath)
  }
})

app.listen(8080, () => {
  console.log("🔥 FFmpeg service rodando na porta 8080")
})
