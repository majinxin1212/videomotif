-- Run with a privileged read role. Never export the buyer or event payload.
select provider,mode,state,last_error,count(*) as events,
  count(*) filter (where state in ('pending','processing') and due_at <= now()) as ready,
  min(received_at) as oldest
from public.payment_inbox where state <> 'done'
group by provider,mode,state,last_error order by oldest;

select i.mode,i.provider,i.event_key,i.last_error,i.attempts,i.received_at,o.order_no,o.status
from public.payment_inbox i left join public.orders o on o.id=i.order_id
where i.state='failed' order by i.received_at limit 100;

select mode,order_no,confirming_at,checked_at,now()-confirming_at as waiting
from public.orders where status='pending' and confirming_at < now()-interval '15 minutes'
order by confirming_at limit 100;
