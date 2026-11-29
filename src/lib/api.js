import { supabase } from '../supabaseClient.js'

export class ApiHatasi extends Error {
  constructor(mesaj, kod) {
    super(mesaj)
    this.name = 'ApiHatasi'
    this.kod = kod
  }
}

function cevir(error) {
  const m = error?.message || 'Bilinmeyen hata'
  const kod = error?.code

  if (
    kod === '42883' ||
    kod === 'PGRST202' ||
    /could not find the function|function .* does not exist/i.test(m)
  ) {
    return new ApiHatasi(
      "Veritabanı kurulumu tamamlanmamış. Supabase → SQL Editor'de supabase/schema.sql dosyasını çalıştır.",
      'KURULUM'
    )
  }
  if (kod === '42P01' || /relation .* does not exist/i.test(m)) {
    return new ApiHatasi(
      "Tablolar bulunamadı. Supabase → SQL Editor'de supabase/schema.sql dosyasını çalıştır.",
      'KURULUM'
    )
  }
  if (/yetkisiz/i.test(m)) {
    return new ApiHatasi('Yetki hatası. Şifre geçersiz olabilir.', 'YETKI')
  }
  if (/failed to fetch|network/i.test(m)) {
    return new ApiHatasi('Sunucuya ulaşılamadı. İnternet bağlantını kontrol et.', 'AG')
  }
  return new ApiHatasi(m, kod)
}

async function rpc(ad, parametreler) {
  const { data, error } = await supabase.rpc(ad, parametreler)
  if (error) throw cevir(error)
  return data
}

/* ------------------------------ HERKESE AÇIK ------------------------------ */

export async function cekilisleriGetir() {
  const { data, error } = await supabase
    .from('v_cekilisler')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw cevir(error)
  return data || []
}

export async function cekilisGetir(id) {
  const { data, error } = await supabase.from('v_cekilisler').select('*').eq('id', id).maybeSingle()
  if (error) throw cevir(error)
  return data
}

export async function katilimcilariGetir(cekilisId) {
  const { data, error } = await supabase
    .from('v_katilimcilar')
    .select('*')
    .eq('cekilis_id', cekilisId)
    .order('kullanilma', { ascending: true })
  if (error) throw cevir(error)
  return data || []
}

export const katil = (kod, cekilisId) =>
  rpc('cekilis_katil', { p_kod: kod, p_cekilis: cekilisId || null })

export const kazananlariHesapla = (id) => rpc('cekilis_kazananlari_hesapla', { p_id: id })

/* -------------------------------- YETKİLİ -------------------------------- */

export const adminGiris = (sifre) => rpc('admin_giris', { p_sifre: sifre })

export const adminCekilisOlustur = (sifre, { baslik, aciklama, kazananSayisi, sureDk }) =>
  rpc('admin_cekilis_olustur', {
    p_sifre: sifre,
    p_baslik: baslik,
    p_aciklama: aciklama,
    p_kazanan_sayisi: kazananSayisi,
    p_sure_dk: sureDk,
  })

export const adminCekilisGuncelle = (sifre, id, alanlar) =>
  rpc('admin_cekilis_guncelle', { p_sifre: sifre, p_id: id, p_alanlar: alanlar })

export const adminBitir = (sifre, id) => rpc('admin_bitir', { p_sifre: sifre, p_id: id })

export const adminCekilisSil = (sifre, id) => rpc('admin_cekilis_sil', { p_sifre: sifre, p_id: id })

export const adminKodOlustur = (sifre, cekilisId, adet) =>
  rpc('admin_kod_olustur', { p_sifre: sifre, p_cekilis: cekilisId, p_adet: adet })

export const adminKodListele = (sifre, cekilisId) =>
  rpc('admin_kod_listele', { p_sifre: sifre, p_cekilis: cekilisId })

export const adminKodIsaret = (sifre, kodId, isaretli) =>
  rpc('admin_kod_isaret', { p_sifre: sifre, p_kod_id: kodId, p_isaretli: isaretli })

export const adminKodSans = (sifre, kodId, sans) =>
  rpc('admin_kod_sans', { p_sifre: sifre, p_kod_id: kodId, p_sans: sans })

export const adminKodSil = (sifre, kodId) =>
  rpc('admin_kod_sil', { p_sifre: sifre, p_kod_id: kodId })

export const adminKodlariTemizle = (sifre, cekilisId) =>
  rpc('admin_kodlari_temizle', { p_sifre: sifre, p_cekilis: cekilisId })
