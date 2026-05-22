<template>
  <div class="auth">
    <div class="auth__side">
      <div class="side__inner">
        <div class="side__logo">
          <i class="bi bi-instagram"></i>
        </div>
        <p class="side__name">InstaClone</p>
        <p class="side__tagline">Seu espaço para compartilhar.</p>
      </div>
    </div>

    <div class="auth__panel">
      <div class="auth-form">
        <p class="auth-form__nav">
          Já tem uma conta?
          <RouterLink :to="{ name: 'login' }">Entrar</RouterLink>
        </p>

        <div class="auth-form__body">
          <h1 class="form-title">Criar conta</h1>
          <p class="form-subtitle">É rápido e gratuito.</p>

          <form @submit.prevent="handleRegister">
            <div class="fields-row">
              <div class="field">
                <label class="field__label" for="nome">Nome</label>
                <input
                  id="nome"
                  v-model="form.name"
                  class="field__input"
                  type="text"
                  placeholder="Seu nome"
                  autocomplete="name"
                  :disabled="loading"
                  required
                />
              </div>

              <div class="field">
                <label class="field__label" for="usuario">Usuário</label>
                <div class="field__row">
                  <span class="field__prefix">@</span>
                  <input
                    id="usuario"
                    v-model="form.username"
                    class="field__input field__input--prefix"
                    type="text"
                    placeholder="nome_usuario"
                    autocomplete="username"
                    :disabled="loading"
                    required
                  />
                </div>
              </div>
            </div>

            <div class="field">
              <label class="field__label" for="email">E-mail</label>
              <input
                id="email"
                v-model="form.email"
                class="field__input"
                type="email"
                placeholder="voce@exemplo.com"
                autocomplete="email"
                :disabled="loading"
                required
              />
            </div>

            <div class="fields-row">
              <div class="field">
                <label class="field__label" for="senha">Senha</label>
                <div class="field__row">
                  <input
                    id="senha"
                    v-model="form.password"
                    class="field__input"
                    :type="showPassword ? 'text' : 'password'"
                    placeholder="••••••••"
                    autocomplete="new-password"
                    :disabled="loading"
                    required
                  />
                  <button type="button" class="field__eye" @click="showPassword = !showPassword">
                    <i :class="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                  </button>
                </div>
              </div>

              <div class="field" :class="{ 'field--error': passwordMismatch }">
                <label class="field__label" for="confirmar">Confirmar</label>
                <input
                  id="confirmar"
                  v-model="form.password_confirmation"
                  class="field__input"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="••••••••"
                  autocomplete="new-password"
                  :disabled="loading"
                  required
                />
                <p v-if="passwordMismatch" class="field__error-hint">Senhas diferentes.</p>
              </div>
            </div>

            <p v-if="error" class="error-msg">{{ error }}</p>

            <button class="btn-submit" type="submit" :disabled="loading || passwordMismatch">
              <span v-if="!loading">Criar conta</span>
              <span v-else class="spinner"></span>
            </button>

            <p class="terms-notice">
              Ao criar conta você concorda com os <a href="#">Termos de Uso</a>.
            </p>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth.js'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const loading = ref(false)
const error = ref('')
const showPassword = ref(false)
const form = reactive({
  name: '',
  username: '',
  email: '',
  password: '',
  password_confirmation: '',
})

const passwordMismatch = computed(() =>
  form.password_confirmation.length > 0 && form.password !== form.password_confirmation
)

async function handleRegister() {
  if (passwordMismatch.value) return
  error.value = ''
  loading.value = true
  try {
    await auth.register(form)
    const redirect = route.query.redirect
    router.push(redirect ? { path: redirect } : { name: 'feed' })
  } catch (err) {
    error.value = err.response?.data?.message ?? 'Não foi possível criar a conta. Tente novamente.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth {
  display: flex;
  width: 100%;
  min-height: 100vh;
}

.auth__side {
  flex: 1;
  background-color: #111;
  background-image: radial-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px);
  background-size: 22px 22px;
  display: flex;
  align-items: center;
  justify-content: center;
}

@media (max-width: 767px) {
  .auth__side { display: none; }
}

.side__inner {
  text-align: center;
  color: #fff;
  padding: 40px;
}

.side__logo {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  background: linear-gradient(135deg, #f09433, #dc2743);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  font-size: 26px;
  color: white;
}

.side__name {
  font-family: 'Billabong', 'Grand Hotel', cursive;
  font-size: 42px;
  letter-spacing: 1px;
  margin-bottom: 10px;
}

.side__tagline {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.45);
  letter-spacing: 0.3px;
}

.auth__panel {
  width: 520px;
  flex-shrink: 0;
  background: var(--color-bg);
  display: flex;
  align-items: stretch;
}

@media (max-width: 767px) {
  .auth__panel {
    width: 100%;
    flex: 1;
  }
}

.auth-form {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 100vh;
  padding: 28px 48px;
}

.auth-form__nav {
  text-align: right;
  font-size: 13px;
  color: var(--color-text-muted);
  margin-bottom: auto;
}

.auth-form__nav a {
  color: var(--color-accent);
  font-weight: 600;
  margin-left: 4px;
}

.auth-form__nav a:hover {
  text-decoration: underline;
}

.auth-form__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 16px 0 40px;
}

.form-title {
  font-size: 26px;
  font-weight: 700;
  color: var(--color-text);
  margin-bottom: 6px;
}

.form-subtitle {
  font-size: 14px;
  color: var(--color-text-muted);
  margin-bottom: 28px;
}

.fields-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.field {
  margin-bottom: 14px;
}

.field__label {
  display: block;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text);
  margin-bottom: 6px;
}

.field__row {
  position: relative;
}

.field__prefix {
  position: absolute;
  left: 11px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 14px;
  color: var(--color-text-muted);
  pointer-events: none;
}

.field__input {
  display: block;
  width: 100%;
  padding: 11px 14px;
  background: var(--color-surface);
  border: 1.5px solid var(--color-border);
  border-radius: 8px;
  font-size: 14px;
  color: var(--color-text);
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s;
}

.field__input--prefix {
  padding-left: 28px;
}

.field__input:focus {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px rgba(0, 149, 246, 0.12);
}

.field__input::placeholder {
  color: var(--color-text-muted);
}

.field__input:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.field--error .field__input {
  border-color: var(--color-error);
  box-shadow: 0 0 0 3px rgba(237, 73, 86, 0.1);
}

.field__eye {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--color-text-muted);
  display: flex;
  align-items: center;
  font-size: 15px;
  padding: 4px;
  transition: color 0.15s;
}

.field__eye:hover {
  color: var(--color-text);
}

.field__error-hint {
  font-size: 11.5px;
  color: var(--color-error);
  margin-top: 4px;
}

.error-msg {
  font-size: 13px;
  color: var(--color-error);
  background: rgba(237, 73, 86, 0.07);
  border-left: 3px solid var(--color-error);
  border-radius: 6px;
  padding: 9px 12px;
  margin-bottom: 14px;
}

.btn-submit {
  width: 100%;
  padding: 12px;
  background: var(--color-accent);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  transition: opacity 0.15s;
}

.btn-submit:hover:not(:disabled) {
  opacity: 0.88;
}

.btn-submit:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.terms-notice {
  font-size: 11.5px;
  color: var(--color-text-muted);
  text-align: center;
  margin-top: 14px;
  line-height: 1.5;
}

.terms-notice a {
  color: var(--color-accent);
  font-weight: 500;
}

.spinner {
  display: inline-block;
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
