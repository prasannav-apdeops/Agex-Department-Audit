# Getting Started

### Reference Documentation
Before go live 
* modify smtp details in application.properties
* modify database creds in application.properties
* modify usedummyemail to false in application.properties
* make sure makers-group-name value is correct in application.properties
* make sure valid rt360 url is mentioned in application.properties
* SchedulerService.java remove runAt startup method
* SchedulerService.java modify cron expression to make scheduler run on required timings


### Guides
* resources/templates/kri-update-email.html contains html message template that is being used to construct email
* Scheduler.service sendDailyKriNotificationAndRemainders is starting point 
* sendDailyKriNotificationAndRemainders method calls KriService.sendKriUpdates with notification type
* KriService.sendKriUpdates pull the kris to be notified for due soon and overdue and email it



