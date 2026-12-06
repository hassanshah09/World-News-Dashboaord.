# Release Checklist

Use this checklist before publishing a new dashboard build.

- [ ] Install dependencies from the lockfile.
- [ ] Run the available lint and type checks.
- [ ] Run the production build.
- [ ] Test login and password recovery if authentication is enabled.
- [ ] Check news loading, search, and filters.
- [ ] Check article detail and saved article flows.
- [ ] Review mobile and desktop layouts.
- [ ] Confirm environment variables are configured in the deployment platform.
- [ ] Verify that no secrets or local environment files are committed.
- [ ] Open the deployed site and check browser console errors.

Record any skipped checks in the release notes.
