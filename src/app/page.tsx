import Link from "next/link";
export default function Home() {
  return <main><h1>PBMobile License Server</h1><p>Backend lisensi berjalan.</p><p><a href="/api/health">Cek status API</a></p><p><Link href="/admin">Buka Dashboard Admin</Link></p></main>;
}
