'use client'
import { use } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useData } from '@/lib/useData'
import { Button } from '@/components/ui'
import { tgl } from '@/lib/utils'

export default function Surat({ params }) {
  const { id } = use(params)
  const supabase = createClient()
  const { data, loading } = useData(
    () => supabase.from('penempatan').select('*, siswa(nis, kelas, jurusan, profiles(nama)), dudi(*), guru(nip, profiles(nama))').eq('id', id).single(),
    [id]
  )
  if (loading) return <p className="text-sm text-slate-400">Memuat...</p>
  if (!data) return <p className="text-sm text-red-600">Data penempatan tidak ditemukan.</p>

  const sekolah = process.env.NEXT_PUBLIC_NAMA_SEKOLAH || 'SMK Negeri 1'
  const alamat = process.env.NEXT_PUBLIC_ALAMAT_SEKOLAH || ''

  return (
    <>
      <div className="no-print mb-4 flex gap-2">
        <Link href="/admin/penempatan" className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-semibold">Kembali</Link>
        <Button onClick={() => window.print()}>Cetak / Simpan PDF</Button>
      </div>
      <article className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-10 font-serif text-[15px] leading-7 print:border-0 print:p-0">
        <div className="border-b-2 border-black pb-3 text-center">
          <p className="text-xl font-bold uppercase">{sekolah}</p>
          <p className="text-sm">{alamat}</p>
        </div>
        <div className="mt-6 flex justify-between">
          <table>
            <tbody>
              <tr><td className="pr-4">Nomor</td><td>: {data.nomor_surat || '...../...../.....'}</td></tr>
              <tr><td>Lampiran</td><td>: -</td></tr>
              <tr><td>Perihal</td><td>: <b>Permohonan Praktik Kerja Lapangan</b></td></tr>
            </tbody>
          </table>
          <p>{tgl(new Date())}</p>
        </div>
        <p className="mt-6">Yth. Pimpinan<br /><b>{data.dudi?.nama}</b><br />{data.dudi?.alamat}{data.dudi?.kota ? `, ${data.dudi.kota}` : ''}</p>
        <p className="mt-6">Dengan hormat,</p>
        <p className="mt-2 text-justify">
          Dalam rangka pelaksanaan program Praktik Kerja Lapangan (magang) bagi peserta didik, bersama ini kami mohon kesediaan Bapak/Ibu menerima siswa berikut untuk melaksanakan magang di instansi yang Bapak/Ibu pimpin:
        </p>
        <table className="my-4 ml-6">
          <tbody>
            <tr><td className="pr-4">Nama</td><td>: {data.siswa?.profiles?.nama}</td></tr>
            <tr><td>NIS</td><td>: {data.siswa?.nis || '-'}</td></tr>
            <tr><td>Kelas</td><td>: {data.siswa?.kelas || '-'}</td></tr>
            <tr><td>Jurusan</td><td>: {data.siswa?.jurusan || '-'}</td></tr>
            <tr><td>Periode</td><td>: {tgl(data.tanggal_mulai)} s.d. {tgl(data.tanggal_selesai)}</td></tr>
            <tr><td>Pembimbing</td><td>: {data.guru?.profiles?.nama || '-'}</td></tr>
          </tbody>
        </table>
        <p className="text-justify">Demikian surat permohonan ini kami sampaikan. Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.</p>
        <div className="mt-10 ml-auto w-64 text-center">
          <p>Kepala Sekolah,</p>
          <div className="h-20" />
          <p className="border-t border-black pt-1">(............................................)</p>
        </div>
      </article>
    </>
  )
}
