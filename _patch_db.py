p='server/db.js'
s=open(p,encoding='utf-8').read()
old = """  orders: [],
  shop_orders: [],
  payments: [],
  payment_audit: [],"""
if old not in s:
    print('MISS'); raise SystemExit(1)
new = old + """
  booking_locations: [],
  booking_assignments: [],
  booking_recee: [],
  execution_updates: [],
  proof_of_work: [],
  campaign_reports: [],
  audit_log: [],
  payment_reminders: [],"""
open(p,'w',encoding='utf-8',newline='\n').write(s.replace(old,new))
print('ok')
