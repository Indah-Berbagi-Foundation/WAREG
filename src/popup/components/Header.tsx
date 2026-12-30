import ProfileMenu from "./ProfileMenu";

export default function Header() {
  return (
    <header className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <img src="/logo.png" alt="" width={48} height={48} />

        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            WAREG
          </h1>

          <p className="text-xs text-slate-500">WhatsApp Remote Group</p>
        </div>
      </div>

      <ProfileMenu />
    </header>
  );
}
