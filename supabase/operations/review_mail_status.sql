-- Read-only. Do not print addresses, API keys, messages or provider responses.
select j.active,j.schedule,
  exists(select from vault.secrets where name='RESEND_API_KEY') as key_present,
  (select status from cron.job_run_details where jobid=j.jobid order by start_time desc limit 1) as latest_run,
  (select max(start_time) from cron.job_run_details where jobid=j.jobid) as last_started
from cron.job j where j.jobname='videomotif-review-emails';

select state,last_error,count(*) as jobs,min(created_at) as oldest,max(accepted_at) as latest_acceptance
from vm_mail.jobs group by state,last_error order by state,last_error;
