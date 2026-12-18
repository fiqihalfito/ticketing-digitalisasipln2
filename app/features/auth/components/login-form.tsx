import { AlertCircle, ArrowLeft, LogIn } from "lucide-react";
import { Form, Link, useNavigation } from "react-router";

import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { Spinner } from "~/components/ui/spinner";

export type LoginActionData = {
  ok: false;
  errors: {
    email?: string;
    password?: string;
    form?: string;
  };
  values: {
    email: string;
  };
};

interface LoginFormProps {
  actionData?: LoginActionData;
  redirectTo?: string;
}

export function LoginForm({ actionData, redirectTo }: LoginFormProps) {
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";
  const errors = actionData && !actionData.ok ? actionData.errors : undefined;

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-xl">Masuk</CardTitle>
        <CardDescription>
          Masuk ke Ticketing Digitalisasi PLN 2 menggunakan email dan kata sandi Anda.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-6">
        {errors?.form ? (
          <Alert variant="destructive">
            <AlertCircle />
            <AlertTitle>Gagal Masuk</AlertTitle>
            <AlertDescription>{errors.form}</AlertDescription>
          </Alert>
        ) : null}

        <Form method="post" noValidate className="flex flex-col gap-6">
          {redirectTo ? (
            <input type="hidden" name="redirectTo" value={redirectTo} />
          ) : null}

          <FieldGroup>
            <Field data-invalid={Boolean(errors?.email) || undefined}>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="nama@iconpln.co.id"
                autoComplete="email"
                defaultValue={actionData?.values?.email ?? ""}
                aria-invalid={Boolean(errors?.email) || undefined}
                required
              />
              {errors?.email ? <FieldError>{errors.email}</FieldError> : null}
            </Field>

            <Field data-invalid={Boolean(errors?.password) || undefined}>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Masukkan password"
                autoComplete="current-password"
                aria-invalid={Boolean(errors?.password) || undefined}
                required
              />
              {errors?.password ? (
                <FieldError>{errors.password}</FieldError>
              ) : null}
            </Field>
          </FieldGroup>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <LogIn data-icon="inline-start" />
            )}
            {isSubmitting ? "Memproses..." : "Masuk"}
          </Button>
        </Form>
      </CardContent>

      <CardFooter className="justify-center">
        <Button
          variant="ghost"
          size="sm"
          render={<Link to="/" />}
          nativeButton={false}
        >
          <ArrowLeft data-icon="inline-start" />
          Kembali ke Beranda
        </Button>
      </CardFooter>
    </Card>
  );
}
