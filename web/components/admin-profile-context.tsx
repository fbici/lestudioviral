"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
export type AdminProfile = {
  displayName: string;
  jobTitle: string;
  bio: string;
  avatarMediaId: string | null;
  avatarUrl: string;
  createdAt: string;
};
type ProfileContext = {
  profile: AdminProfile | null;
  loading: boolean;
  error: string;
  editable: boolean;
  reload: () => Promise<void>;
  setProfile: (profile: AdminProfile) => void;
};
const Context = createContext<ProfileContext | null>(null);
export function AdminProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<AdminProfile | null>(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [editable, setEditable] = useState(false);
  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const r = await fetch("/api/admin/profile", { cache: "no-store" });
      const d = (await r.json()) as {
        profile?: AdminProfile;
        editable?: boolean;
        error?: string;
      };
      if (!r.ok || !d.profile) throw Error(d.error || "Profil indisponible.");
      setProfile(d.profile);
      setEditable(d.editable === true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Profil indisponible.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void reload();
  }, [reload]);
  return (
    <Context.Provider
      value={{ profile, loading, error, editable, reload, setProfile }}
    >
      {children}
    </Context.Provider>
  );
}
export function useAdminProfile() {
  const value = useContext(Context);
  if (!value) throw Error("AdminProfileProvider missing");
  return value;
}
export function ProfileAvatar({
  profile,
}: {
  profile: Pick<AdminProfile, "displayName" | "avatarUrl"> | null;
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [profile?.avatarUrl]);
  const initials = (profile?.displayName || "Administrateur")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0])
    .join("")
    .toUpperCase();
  return (
    <span className="admin-avatar" aria-hidden="true">
      {profile?.avatarUrl && !failed ? (
        <img
          src={profile.avatarUrl}
          alt=""
          width={40}
          height={40}
          onError={() => setFailed(true)}
        />
      ) : (
        initials
      )}
    </span>
  );
}
