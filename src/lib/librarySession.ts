import {createClient} from "@/lib/supabase/server";

export async function hasLibrarySession() {
  try {
    const {data, error} = await createClient().auth.getUser();
    return !error && Boolean(data.user?.id);
  } catch {
    return false;
  }
}
