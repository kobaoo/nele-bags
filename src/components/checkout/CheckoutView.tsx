"use client";

import Link from "next/link";
import { type FormEvent, type ReactNode, useRef, useState } from "react";
import { BagPhoto } from "@/components/ui/BagPhoto";
import { ru } from "@/content/ru";
import { formatPhone, formatPrice, isPhoneComplete } from "@/lib/format";
import { type OrderForm, orderText, whatsappUrl } from "@/lib/order";
import { cartLines, cartTotal, useCart } from "@/store/cart";

const t = ru.checkout;
type Errors = Partial<Record<"name" | "phone" | "city", string>>;

function validate(f: OrderForm): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = t.errors.name;
  if (!isPhoneComplete(f.phone)) e.phone = t.errors.phone;
  if (f.delivery === "shipping" && f.city.trim().length < 2)
    e.city = t.errors.city;
  return e;
}

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block font-bold">
        {label}{" "}
        {hint && (
          <span className="font-normal text-ink-soft">
            ({hint.toLowerCase()})
          </span>
        )}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-[#a3260f]">
          {error}
        </p>
      )}
    </div>
  );
}

export function CheckoutView() {
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const lines = cartLines(items);
  const formRef = useRef<HTMLFormElement>(null);
  const [form, setForm] = useState<OrderForm>({
    name: "",
    phone: "",
    city: "",
    delivery: "pickup",
    comment: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState<string | null>(null);

  const change = (patch: Partial<OrderForm>) => {
    setForm((f) => ({ ...f, ...patch }));
    setErrors((e) => {
      const next = { ...e };
      for (const k of Object.keys(patch)) delete next[k as keyof Errors];
      return next;
    });
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      formRef.current?.querySelector<HTMLInputElement>(`#${first}`)?.focus();
      return;
    }
    const url = whatsappUrl(orderText(items, form));
    window.open(url, "_blank", "noopener");
    setSent(url);
  };
  const aria = (k: keyof Errors) => ({
    "aria-invalid": Boolean(errors[k]),
    "aria-describedby": errors[k] ? `${k}-error` : undefined,
  });

  if (lines.length === 0) {
    return (
      <div className="mt-12">
        <p className="font-serif text-3xl">{ru.cart.empty}</p>
        <p className="mt-2 text-ink-soft">{ru.cart.emptyText}</p>
        <Link href="/catalog" className="btn btn-ghost mt-6">
          {ru.home.heroCta}
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-12 grid gap-14 md:grid-cols-12">
      {sent ? (
        <div className="md:col-span-7" role="status">
          <h2 className="text-5xl">{t.sentTitle}</h2>
          <p className="mt-4 max-w-md">{t.sentText}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={sent}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary"
            >
              {t.sentLink}
            </a>
            <button type="button" className="btn btn-ghost" onClick={clear}>
              {t.sentClear}
            </button>
          </div>
        </div>
      ) : (
        <form
          ref={formRef}
          noValidate
          onSubmit={submit}
          className="flex flex-col gap-7 md:col-span-7 lg:col-span-6"
        >
          <p className="max-w-md text-ink-soft">{t.lead}</p>
          <Field id="name" label={t.name} error={errors.name}>
            <input
              id="name"
              className="field field-box"
              autoComplete="name"
              placeholder={t.namePlaceholder}
              value={form.name}
              onChange={(e) => change({ name: e.target.value })}
              {...aria("name")}
            />
          </Field>
          <Field id="phone" label={t.phone} error={errors.phone}>
            <input
              id="phone"
              className="field field-box"
              type="tel"
              autoComplete="tel"
              placeholder="+7 (___) ___-__-__"
              value={form.phone}
              onFocus={() => !form.phone && change({ phone: "+7 (" })}
              onBlur={() => form.phone === "+7 (" && change({ phone: "" })}
              onChange={(e) => change({ phone: formatPhone(e.target.value) })}
              {...aria("phone")}
            />
          </Field>
          <fieldset>
            <legend className="mb-2 font-bold">{t.delivery}</legend>
            {(["pickup", "courier", "shipping"] as const).map((d) => (
              <label key={d} className="tag-option">
                <input
                  type="radio"
                  name="delivery"
                  checked={form.delivery === d}
                  onChange={() => change({ delivery: d, city: form.city })}
                />
                {t[d]}
              </label>
            ))}
          </fieldset>
          {form.delivery === "shipping" && (
            <Field id="city" label={t.city} error={errors.city}>
              <input
                id="city"
                className="field field-box"
                autoComplete="address-level2"
                placeholder={t.cityPlaceholder}
                value={form.city}
                onChange={(e) => change({ city: e.target.value })}
                {...aria("city")}
              />
            </Field>
          )}
          <Field id="comment" label={t.comment} hint={t.commentHint}>
            <textarea
              id="comment"
              rows={3}
              className="field field-box resize-y"
              placeholder={t.commentPlaceholder}
              value={form.comment}
              onChange={(e) => change({ comment: e.target.value })}
            />
          </Field>
          <button type="submit" className="btn btn-primary self-start">
            {t.submit}
          </button>
        </form>
      )}
      <aside className="md:col-span-5 lg:col-span-5 lg:col-start-8">
        <div className="bg-paper-2 p-6 md:sticky md:top-28 md:p-8">
          <h2 className="text-4xl">{t.yourOrder}</h2>
          <ul className="mt-5">
            {lines.map((l) => (
              <li
                key={`${l.slug}-${l.color}`}
                className="flex items-center gap-4 border-t border-line py-3"
              >
                <span className="relative h-16 w-16 shrink-0">
                  <BagPhoto
                    src={
                      l.bag.colors.find((c) => c.name === l.color)?.image ??
                      l.bag.cutout
                    }
                    alt=""
                    sizes="64px"
                    className="object-contain"
                  />
                </span>
                <span className="flex-1 leading-tight">
                  <span className="font-serif text-2xl font-semibold">
                    {l.bag.name}
                  </span>
                  <br />
                  <span className="text-sm text-ink-soft">
                    {l.color}, {l.qty} {t.message.pcs}
                  </span>
                </span>
                <span className="whitespace-nowrap">{formatPrice(l.sum)}</span>
              </li>
            ))}
          </ul>
          <p className="flex items-baseline justify-between border-t border-ink pt-4">
            {ru.cart.total}
            <span className="font-serif text-4xl font-semibold">
              {formatPrice(cartTotal(items))}
            </span>
          </p>
        </div>
      </aside>
    </div>
  );
}
