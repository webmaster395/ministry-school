"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

/** Change la sensibilité (ministère) de l'étudiant connecté. */
export async function changeMinistry(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Non authentifié");

  const ministryId = formData.get("ministry_id") as string;
  if (!ministryId) return;

  const { error } = await supabase.rpc("set_my_ministry_choice", {
    p_ministry: ministryId,
  });

  if (error) throw new Error("Le changement de sensibilité a échoué : " + error.message);

  revalidatePath("/etudiant", "layout");
}

/** Confirme le parcours proposé après la publication du résultat APEST. */
export async function acknowledgeApestMinistryNotice() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Non authentifié");

  const { error } = await supabase.rpc("acknowledge_apest_ministry_notice");
  if (error) throw new Error("La confirmation du parcours a échoué : " + error.message);

  revalidatePath("/etudiant/formation");
  revalidatePath("/etudiant", "layout");
}
