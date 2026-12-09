-- Applied to the live ERP (Supabase project zktosatjlmhsqciljreg) on 2026-12-09.
--
-- 1. Staff-only ERP functions could be called with the public (anon) key.
--    Each already checks the caller's role and returns nothing or raises for
--    anonymous callers, so no data leaked; this removes the anon grant as
--    a second line of defence. Logged-in staff (authenticated) keep access.
--    The storefront functions the website uses with the public key stay
--    public: get_catalog, get_catalog_for, website_branch_counties,
--    place_online_order, place_online_order_for, get_online_order_status,
--    storefront_catalog, storefront_health, storefront_place_order.
--    Role helpers used in row-level-security policies (_is_accounts, _is_hr,
--    _fleet_access) are left alone so anon reads keep returning no rows
--    instead of erroring.
do $$
declare f regprocedure;
begin
  for f in
    select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = any (array[
      'account_activity','account_ledger','add_fixed_asset','approve_payroll','attendance_roster',
      'clock_in','clock_out','create_credit_note','decide_leave','delete_journal','dispose_asset',
      'fleet_summary','generate_payroll','pay_payroll','pay_supplier','post_journal','record_expense',
      'report_cash_flow','report_payables','report_receivables','report_sales_by_customer',
      'report_sales_by_staff','report_vat','run_depreciation','set_reconciled'])
  loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end $$;

-- 2. Pin search_path on the functions the Supabase security advisor flagged.
alter function public._norm_phone(text) set search_path = '';
alter function public._today() set search_path = '';
alter function public._protect_system_account() set search_path = '';
alter function public._lock_service_cost() set search_path = '';
alter function public._lock_payroll() set search_path = '';
