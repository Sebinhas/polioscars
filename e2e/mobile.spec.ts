import { test, expect, type Page } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'

// Requiere Supabase local (npx supabase start + db reset con seed).
const SUPABASE_URL = process.env.E2E_SUPABASE_URL ?? 'http://[::1]:54321'
const SERVICE_KEY = process.env.E2E_SERVICE_ROLE_KEY ?? ''
const LONG_CAT = 'c1000000-0000-0000-0000-000000000001'
const SHOTS = process.env.E2E_SHOTS_DIR

test.beforeEach(async ({ page }) => {
  // la entrada de gala tapa la página unos segundos; en estas pruebas ya se vio
  await page.addInitScript(() => localStorage.setItem('poli-oscars-intro-v1', '1'))
})

async function noHorizontalScroll(page: Page) {
  const w = await page.evaluate(() => document.documentElement.scrollWidth)
  expect(w).toBeLessThanOrEqual(360)
}

async function shot(page: Page, name: string) {
  if (!SHOTS) return
  await page.waitForTimeout(900)
  await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true })
}

test('voter flow fits a 360px phone', async ({ page }) => {
  const email = `e2e${Date.now()}@correo.co`
  await page.goto('/entrar')
  await expect(page.getByRole('heading', { name: /Los Poli/ })).toBeVisible()
  await noHorizontalScroll(page)
  await shot(page, '1-registro')

  await page.getByLabel('Tu nombre').fill('Andrés Prueba')
  await page.getByLabel('Correo').fill(email)
  await page.getByLabel('Contraseña', { exact: true }).fill('123456')
  await page.getByLabel('Confirmar contraseña').fill('123456')
  await page.getByRole('button', { name: 'Entrar a la gala' }).click()

  await expect(page.getByRole('heading', { name: /nominaciones/ })).toBeVisible()
  await page.getByRole('tab', { name: /Masculino/ }).click()
  await noHorizontalScroll(page)
  await shot(page, '2-nominaciones')

  await page.goto(`/votar/${LONG_CAT}`)
  await expect(page.getByRole('button', { name: 'Confirmar mi voto' })).toBeVisible()
  await noHorizontalScroll(page)
  await shot(page, '3-votar')

  // el último nominado no queda tapado por la barra inferior al bajar del todo
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  const options = page.locator('fieldset label')
  const last = options.last()
  const lastBox = (await last.boundingBox())!
  const barBox = (await page.locator('.bottom-bar').boundingBox())!
  expect(lastBox.y + lastBox.height).toBeLessThanOrEqual(barBox.y + 1)

  await last.click()
  await page.getByRole('button', { name: 'Confirmar mi voto' }).click()
  await expect(page.getByRole('heading', { name: /registrado/ })).toBeVisible()
  await noHorizontalScroll(page)
  await shot(page, '4-votado')
})

test('admin panel fits a 360px phone', async ({ page }) => {
  test.skip(!SERVICE_KEY, 'E2E_SERVICE_ROLE_KEY no definido')
  const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } })
  const email = `admin${Date.now()}@correo.co`
  const { data, error } = await admin.auth.admin.createUser({ email, password: '123456', email_confirm: true, user_metadata: { name: 'Admin' } })
  expect(error).toBeNull()
  await admin.from('profiles').update({ role: 'admin' }).eq('id', data.user!.id)

  await page.goto('/entrar')
  await page.getByRole('button', { name: 'Inicia sesión' }).click()
  await page.getByLabel('Correo').fill(email)
  await page.getByLabel('Contraseña', { exact: true }).fill('123456')
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()

  await expect(page.getByRole('heading', { name: 'Resultados' })).toBeVisible()
  await noHorizontalScroll(page)
  await shot(page, '5-admin-resultados')
  for (const [tab, heading, name] of [
    ['Categorías', 'Categorías', '6-admin-categorias'],
    ['Jugadores', 'Jugadores', '7-admin-jugadores'],
    ['Votos', 'Votos', '8-admin-votos'],
  ]) {
    await page.getByRole('link', { name: tab }).click()
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible()
    await noHorizontalScroll(page)
    await shot(page, name)
  }
})

test('all admin tabs are fully visible at 360px', async ({ page }) => {
  test.skip(!SERVICE_KEY, 'E2E_SERVICE_ROLE_KEY no definido')
  const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } })
  const email = `admin2${Date.now()}@correo.co`
  const { data } = await admin.auth.admin.createUser({ email, password: '123456', email_confirm: true, user_metadata: { name: 'Admin' } })
  await admin.from('profiles').update({ role: 'admin' }).eq('id', data.user!.id)
  await page.goto('/entrar')
  await page.getByRole('button', { name: 'Inicia sesión' }).click()
  await page.getByLabel('Correo').fill(email)
  await page.getByLabel('Contraseña', { exact: true }).fill('123456')
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  const votos = page.getByRole('link', { name: 'Votos' })
  await expect(votos).toBeVisible()
  const box = (await votos.boundingBox())!
  expect(box.x + box.width).toBeLessThanOrEqual(360)
})

test('the curtain intro opens on first visit and leaves the page usable', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } })
  const page = await ctx.newPage()
  await page.goto('/entrar')
  await expect(page.getByRole('dialog', { name: 'Bienvenida a Los Poli Oscars' })).toBeVisible()
  await expect(page.getByRole('dialog', { name: 'Bienvenida a Los Poli Oscars' })).toBeHidden({ timeout: 6000 })
  await expect(page.getByRole('button', { name: 'Entrar a la gala' })).toBeVisible()
  await noHorizontalScroll(page)
  await page.reload()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await ctx.close()
})
