"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, Mail } from "lucide-react";
import { AuthShell } from "@/components/AuthShell";
import { requestPasswordReset, updateAccountPassword } from "@/lib/demo-session";
import { createClient } from "@/lib/supabase/client";

type Screen = "request" | "sent" | "reset" | "updated";

export default function ResetPasswordPage() {
  const [screen, setScreen] = useState<Screen>("request");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function detectRecoverySession() {
      const { data } = await createClient().auth.getSession();
      if (!active || !data.session) return;
      setScreen("reset");
    }
    void detectRecoverySession();
    return () => { active = false; };
  }, []);

  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const normalizedEmail = email.trim();
    if (!normalizedEmail.includes("@")) return setError("Введите корректный email");

    setIsSubmitting(true);
    try {
      await requestPasswordReset(normalizedEmail);
      setScreen("sent");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Не удалось отправить письмо");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function submitNewPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password.length < 8) return setError("Пароль должен содержать минимум 8 символов");
    if (password !== confirmation) return setError("Пароли не совпадают");

    setIsSubmitting(true);
    try {
      await updateAccountPassword(password);
      setPassword("");
      setConfirmation("");
      setScreen("updated");
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Не удалось обновить пароль");
    } finally {
      setIsSubmitting(false);
    }
  }

  const heading = screen === "reset" ? "Новый пароль" : "Восстановить пароль";
  const description = screen === "reset"
    ? "Придумайте новый пароль для входа в Mira."
    : "Отправим защищённую ссылку на вашу почту.";

  return (
    <AuthShell eyebrow="Доступ к Mira" title="Вернём доступ спокойно" text="Ваша история и записи останутся на месте." quote="Личные данные остаются личными">
      <div className="auth-form-heading"><h2>{heading}</h2><p>{description}</p></div>

      {screen === "request" && <form className="auth-form" onSubmit={submitRequest} noValidate>
        <label><span>Email</span><div className="input-wrap"><Mail /><input type="email" autoComplete="email" placeholder="you@example.com" required value={email} onChange={(event) => setEmail(event.target.value)} /></div></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button auth-submit" type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>{isSubmitting ? "Отправляем…" : "Отправить ссылку"} <ArrowRight /></button>
      </form>}

      {screen === "sent" && <section className="auth-confirmation" role="status">
        <span className="auth-confirmation-icon"><Mail /></span>
        <h3>Проверьте почту</h3>
        <p>Если адрес <strong>{email.trim()}</strong> зарегистрирован, мы отправили ссылку для создания нового пароля.</p>
        <button className="button auth-submit" type="button" onClick={() => setScreen("request")}>Отправить ещё раз <ArrowRight /></button>
      </section>}

      {screen === "reset" && <form className="auth-form" onSubmit={submitNewPassword} noValidate>
        <label><span>Новый пароль</span><div className="input-wrap"><KeyRound /><input type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Минимум 8 символов" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}>{showPassword ? <EyeOff /> : <Eye />}</button></div></label>
        <label><span>Повторите пароль</span><div className="input-wrap"><KeyRound /><input type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Повторите пароль" required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} /></div></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button auth-submit" type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>{isSubmitting ? "Сохраняем…" : "Сохранить пароль"} <ArrowRight /></button>
      </form>}

      {screen === "updated" && <section className="auth-confirmation" role="status">
        <span className="auth-confirmation-icon"><CheckCircle2 /></span>
        <h3>Пароль обновлён</h3>
        <p>Теперь войдите в Mira с новым паролем.</p>
        <Link className="button auth-submit" href="/login">Войти <ArrowRight /></Link>
      </section>}

      {screen !== "updated" && <p className="auth-switch">Вспомнили пароль? <Link href="/login">Войти</Link></p>}
    </AuthShell>
  );
}
