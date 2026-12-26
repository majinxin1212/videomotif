create or replace function vm_mail.message(product text,action text,feedback text,can_retry boolean,sid uuid)
returns jsonb language sql immutable security invoker set search_path='' as $$
 select jsonb_build_object(
  'subject',case action when 'approve' then 'VideoMotif approved your submission'
    when 'request_changes' then 'VideoMotif needs more information'
    when 'reject' then 'Your VideoMotif submission was declined' end,
  'text',concat_ws(E'\n\n',
    'Hello,',
    'We reviewed your submission for '||regexp_replace(product,'[[:cntrl:]]',' ','g')||'.',
    case action when 'approve' then 'Your submission was approved. Publication and sponsor scheduling are separate steps.'
      when 'request_changes' then 'Please update your details and resubmit for review.'
      when 'reject' then case when can_retry then 'Your submission was declined. You can edit it and resubmit for review.'
        else 'Your submission was declined. This decision is final.' end end,
    case when action<>'approve' and nullif(btrim(feedback),'') is not null then 'Reviewer feedback:'||E'\n'||feedback end,
    'For help, contact support@videomotif.com and include your submission ID: '||sid,
    'VideoMotif editorial team'));
$$;
revoke all on function vm_mail.message(text,text,text,boolean,uuid) from public,anon,authenticated,service_role;
