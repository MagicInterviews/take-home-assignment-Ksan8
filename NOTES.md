---
time-spent: ~5 hours
---

# Notes

> Candidates, please leave any applicable notes in this file.

## New functionality

- added `getCurrentUserRole` so that pages could be aware of user role; this query runs in parallel with query to fetch page data
- added a couple migrations to add `grade_levels` columns to `teachers` and `tools` tables + updated relevant types (generated and non-)
- added `Teacher` and `Admin` types
- added `PATCH` request functionality to update `/tools/[id]` and `/teachers/[id]`
- added a reusable `GradeLevelEditor` component that displays assigned grade levels + an "Edit" button, allowing an admin to assign/unassign grade levels to either a teacher or a tool
- added a filter on the `/tools` page (which uses a new `SelectField` component), allowing a user to filter by grade level

## Refactor

- pulled out `redirectAfterAuth` function in `actions.ts` (single source of truth instead of duplicate code)
- added a bit of error handling

## Fixed

- added redirect to `/tools` when user with role `'teacher'` attempts to access `/admin`
- added role check to `AppHeader` to conditionally show/hide "Admin" nav item
- updated `GET` request for `/tools` to [when user is a teacher] fetch a list of disabled tools for that teacher and return _only_ tools that are enabled
- updated `/tools` `GET` function to return correct organization name for admin user (instead of "Your Organization" default)
