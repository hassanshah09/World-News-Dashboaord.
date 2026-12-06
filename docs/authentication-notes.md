# Authentication Notes

The source archive includes login, sign-up, password recovery, and an authentication context, along with a Supabase client integration.

## Security checks
- Keep public client configuration separate from private secrets.
- Validate user input before submitting forms.
- Show clear errors without exposing internal service details.
- Protect authenticated routes where required.
- Test sign-up, login, logout, and password recovery independently.

Review Supabase policies as well as frontend checks. Frontend visibility alone is not access control.
