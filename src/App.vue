<template>
  <div class="min-h-screen bg-[#1A2550] flex flex-col items-center font-sans">
    <!-- Header -->
    <header class="w-full max-w-lg px-4 pt-8 pb-4 text-center">
      <h1 class="text-xl font-bold text-white mb-1">5年知行社 · 欢迎海报</h1>
      <p class="text-sm text-[#8EA0D0]">手机上传头像 + 填昵称日期，立即生成可保存海报</p>
    </header>

    <!-- Form Card -->
    <div class="w-full max-w-lg px-4 pb-6 flex-1">
      <div class="bg-[#1F2D66] rounded-2xl px-5 py-6 space-y-5">

        <!-- Avatar Upload -->
        <div>
          <label class="text-sm text-white font-medium mb-2 block">成员头像</label>
          <div
            class="relative bg-[#182254] border border-dashed rounded-xl flex items-center gap-4 cursor-pointer transition-colors hover:border-[#566CD9]/60 p-4"
            :class="avatarPreview ? 'border-[#566CD9]/40' : 'border-[#3A4D8A]/40'"
            @click="triggerUpload"
          >
            <!-- Circle Preview / Placeholder -->
            <div class="flex-shrink-0 w-16 h-16 rounded-full bg-[#15204D] border-2 flex items-center justify-center overflow-hidden"
              :class="avatarPreview ? 'border-[#566CD9]/50' : 'border-dashed border-[#3A4D8A]/50'">
              <img v-if="avatarPreview" :src="avatarPreview" class="w-full h-full object-cover" alt="头像预览" />
              <span v-else class="text-2xl text-[#4A5FA0]">+</span>
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm text-[#B8C8E8]">点击选择 / 拍照上传头像</p>
              <p class="text-xs text-[#5A70B0] mt-0.5">支持 jpg, png, webp</p>
            </div>
          </div>
          <input ref="fileInput" type="file" accept="image/jpeg,image/png,image/webp" @change="onAvatarChange" />
        </div>

        <!-- Nickname -->
        <div>
          <label class="text-sm text-white font-medium mb-2 block">昵称</label>
          <div class="relative">
            <input
              v-model="nickname"
              type="text"
              placeholder="如：沐溪 / Shmily.琳"
              maxlength="24"
              class="w-full bg-[#182254] border border-[#3A4D8A]/40 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors focus:border-[#566CD9]/70 placeholder:text-[#4A5FA0]"
            />
            <span class="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#4A5FA0]">
              {{ nickname.length }}/24
            </span>
          </div>
        </div>

        <!-- Join Date -->
        <div>
          <label class="text-sm text-white font-medium mb-2 block">加入日期</label>
          <input
            v-model="joinDate"
            type="date"
            class="w-full bg-[#182254] border border-[#3A4D8A]/40 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors focus:border-[#566CD9]/70 [color-scheme:dark]"
          />
        </div>

        <!-- Generate Button -->
        <button
          @click="generate"
          :disabled="!canGenerate || generating"
          class="w-full py-3.5 rounded-xl text-base font-bold transition-all duration-200"
          :class="canGenerate && !generating
            ? 'bg-[#FBC71A] text-[#1A2550] hover:bg-[#FFE08A] active:scale-[0.98]'
            : 'bg-[#3A4D8A]/30 text-[#5A70B0] cursor-not-allowed'"
        >
          <span v-if="generating">
            <span class="inline-block w-4 h-4 border-2 border-[#1A2550] border-t-transparent rounded-full animate-spin mr-2 align-middle"></span>
            {{ progressText }}
          </span>
          <span v-else>生成海报</span>
        </button>

        <!-- Font loading hint -->
        <p class="text-xs text-[#4A5FA0] text-center">
          首次加载字体资源（约 2MB），之后已缓存，秒开
        </p>
      </div>

      <!-- Status -->
      <p class="text-center mt-4 text-xs" :class="errorText ? 'text-red-400' : 'text-[#FBC71A]'">
        {{ errorText || statusText }}
      </p>

      <!-- Preview -->
      <div v-if="posterUrl" class="mt-6 bg-[#1F2D66] rounded-2xl px-4 py-4">
        <p class="text-sm text-white font-medium mb-3 text-center">海报预览（长按或右键保存）</p>
        <div class="rounded-xl overflow-hidden shadow-lg">
          <img :src="posterUrl" alt="欢迎海报" class="w-full block" />
        </div>
        <button
          @click="downloadPoster"
          class="w-full mt-4 py-3 rounded-xl text-sm font-bold bg-[#FBC71A] text-[#1A2550] hover:bg-[#FFE08A] active:scale-[0.98] transition-all"
        >
          下载 PNG 原图
        </button>
      </div>
    </div>

    <!-- Footer -->
    <footer class="w-full max-w-lg px-4 pb-8 pt-2 text-center">
      <p class="text-xs text-[#3A4D8A]">小熊 5 年知行社 · 蓝黄版</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { renderPoster } from './renderer.js'

const fileInput = ref(null)
const avatarPreview = ref('')
const avatarFile = ref(null)
const nickname = ref('')
const joinDate = ref('')
const generating = ref(false)
const progressText = ref('')
const posterUrl = ref('')
const errorText = ref('')
const statusText = ref('就绪，填好信息点「生成海报」')

const canGenerate = computed(() => {
  return avatarPreview.value && nickname.value.trim() && joinDate.value
})

function triggerUpload() {
  fileInput.value?.click()
}

function onAvatarChange(e) {
  const file = e.target.files?.[0]
  if (!file) return
  avatarFile.value = file
  const reader = new FileReader()
  reader.onload = (ev) => {
    avatarPreview.value = ev.target.result
  }
  reader.readAsDataURL(file)
}

async function generate() {
  if (!canGenerate.value || generating.value) return
  generating.value = true
  errorText.value = ''
  posterUrl.value = ''
  statusText.value = ''

  try {
    const blob = await renderPoster({
      avatar: avatarFile.value || avatarPreview.value,
      nickname: nickname.value.trim(),
      joinDate: joinDate.value,
      onProgress: (msg) => { progressText.value = msg }
    })
    posterUrl.value = URL.createObjectURL(blob)
    statusText.value = '生成成功！' + ' 880 × 1520 PNG'
    progressText.value = ''
  } catch (err) {
    console.error(err)
    errorText.value = '生成失败：' + (err.message || '未知错误，请重试')
  } finally {
    generating.value = false
  }
}

function downloadPoster() {
  if (!posterUrl.value) return
  const a = document.createElement('a')
  a.href = posterUrl.value
  a.download = `5年知行社欢迎海报_${nickname.value.trim()}_${joinDate.value.replace(/-/g, '.')}.png`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

// Set default date to today
if (!joinDate.value) {
  const today = new Date()
  joinDate.value = today.toISOString().slice(0, 10)
}
</script>
