# Official Huginn Agent Catalog (74 Agents)

Extracted directly from [`huginn/huginn`](https://github.com/huginn/huginn) `app/models/agents/*.rb`.

| Agent Class | Category | Schedule | Events (Emit / Recv) | Summary |
| :--- | :---: | :---: | :---: | :--- |
| `Agents::AftershipAgent` | integration | `every_10m` | Yes / No | The Aftership agent allows you to track your shipment from aftership and emit them into events. |
| `Agents::AttributeDifferenceAgent` | integration | `none` | Yes / Yes | The Attribute Difference Agent receives events and emits a new event with the difference or change of a specific attribute in comparison to the previous event received. |
| `Agents::ChangeDetectorAgent` | integration | `none` | Yes / Yes | The Change Detector Agent receives a stream of events and emits a new event when a property of the received event changes. |
| `Agents::CommanderAgent` | control | `optional` | No / Yes | The Commander Agent is triggered by schedule or an incoming event, and commands other agents ("targets") to run, disable, configure, or enable themselves. |
| `Agents::CsvAgent` | input | `none` | Yes / Yes | CsvAgent Huginn automation agent. |
| `Agents::DataOutputAgent` | integration | `none` | No / Yes | DataOutputAgent Huginn automation agent. |
| `Agents::DeDuplicationAgent` | integration | `none` | Yes / Yes | The De-duplication Agent receives a stream of events and remits the event if it is not a duplicate. |
| `Agents::DelayAgent` | control | `every_12h` | Yes / Yes | The DelayAgent stores received Events and emits copies of them on a schedule. Use this as a buffer or queue of Events. |
| `Agents::DigestAgent` | transform | `6am` | Yes / Yes | The Digest Agent collects any Events sent to it and emits them as a single event. |
| `Agents::DropboxFileUrlAgent` | integration | `none` | Yes / Yes | The _DropboxFileUrlAgent_ is used to work with Dropbox. It takes a file path (or multiple files paths) and emits events with either [temporary links](https://www.dropbox.com/developers/core/docs#media) or [permanent l... |
| `Agents::DropboxWatchAgent` | integration | `every_1m` | Yes / No | The Dropbox Watch Agent watches the given `dir_to_watch` and emits events with the detected changes. |
| `Agents::EmailAgent` | integration | `never` | No / Yes | The Email Agent sends any events it receives via email immediately. |
| `Agents::EmailDigestAgent` | transform | `5am` | No / Yes | The Email Digest Agent collects any Events sent to it and sends them all via email when scheduled. The number of used events also relies on the `Keep events` option of the emitting Agent, meaning that if events expire... |
| `Agents::EventFormattingAgent` | integration | `none` | Yes / Yes | The Event Formatting Agent allows you to format incoming Events, adding new fields as needed. |
| `Agents::EvernoteAgent` | integration | `never` | Yes / Yes | The Evernote Agent connects with a user's Evernote note store. |
| `Agents::FtpsiteAgent` | input | `every_12h` | Yes / Yes | Events look like this: |
| `Agents::GapDetectorAgent` | integration | `every_10m` | Yes / Yes | The Gap Detector Agent will watch for holes or gaps in a stream of incoming Events and generate "no data alerts". |
| `Agents::GoogleCalendarPublishAgent` | integration | `none` | Yes / Yes | The Google Calendar Publish Agent creates events on your Google Calendar. |
| `Agents::GoogleTranslationAgent` | integration | `none` | Yes / Yes | The Translation Agent will attempt to translate text between natural languages. |
| `Agents::HipchatAgent` | output | `none` | No / Yes | The Hipchat Agent sends messages to a Hipchat Room |
| `Agents::HttpStatusAgent` | integration | `every_12h` | Yes / Yes | The HttpStatusAgent will check a url and emit the resulting HTTP status code with the time that it waited for a reply. Additionally, it will optionally emit the value of one or more specified headers. |
| `Agents::ImapFolderAgent` | input | `every_30m` | Yes / No | The Imap Folder Agent checks an IMAP server in specified folders and creates Events based on new mails found since the last run. In the first visit to a folder, this agent only checks for the initial status and does n... |
| `Agents::JabberAgent` | output | `none` | Yes / Yes | The Jabber Agent will send any events it receives to your Jabber/XMPP IM account. |
| `Agents::JavaScriptAgent` | transform | `never` | Yes / Yes | JavaScriptAgent Huginn automation agent. |
| `Agents::JiraAgent` | integration | `every_10m` | Yes / No | The Jira Agent subscribes to Jira issue updates. |
| `Agents::JqAgent` | integration | `none` | Yes / Yes | The Jq Agent allows you to process incoming Events with [jq](https://stedolan.github.io/jq/) the JSON processor. () |
| `Agents::JsonParseAgent` | integration | `none` | Yes / Yes | The JSON Parse Agent parses a JSON string and emits the data in a new event or merge with with the original event. |
| `Agents::KeyValueStoreAgent` | integration | `none` | No / Yes | The Key-Value Store Agent is a data storage that keeps an associative array in its memory. It receives events to store values and provides the data to other agents as an object via Liquid Templating. |
| `Agents::LiquidOutputAgent` | transform | `none` | No / Yes | LiquidOutputAgent Huginn automation agent. |
| `Agents::LocalFileAgent` | integration | `every_1h` | Yes / Yes | LocalFileAgent Huginn automation agent. |
| `Agents::ManualEventAgent` | control | `none` | Yes / No | The Manual Event Agent is used to manually create Events for testing or other purposes. |
| `Agents::MqttAgent` | integration | `optional` | Yes / Yes | The MQTT Agent allows both publication and subscription to an MQTT topic. |
| `Agents::OpenaiImageGenerationAgent` | integration | `never` | Yes / Yes | The OpenAI Image Generation Agent generates images using any OpenAI-compatible image generation API (DALL-E 2, DALL-E 3, or compatible services). |
| `Agents::OpenaiLlmAgent` | integration | `never` | Yes / Yes | The OpenAI LLM Agent sends chat completion requests to any OpenAI-compatible API and emits the response as an event. |
| `Agents::OpenaiSpeechAgent` | integration | `never` | Yes / Yes | The OpenAI Speech Agent provides both **speech-to-text** (Whisper) and **text-to-speech** (TTS) capabilities using any OpenAI-compatible API. |
| `Agents::OpenaiVideoGenerationAgent` | integration | `never` | Yes / Yes | The OpenAI Video Generation Agent generates videos using any OpenAI-compatible video generation API (e.g. Sora or compatible services). |
| `Agents::PdfInfoAgent` | integration | `none` | Yes / Yes | The PDF Info Agent returns the metadata contained within a given PDF file, using the pdf-reader gem. |
| `Agents::PeakDetectorAgent` | filter | `none` | Yes / Yes | The Peak Detector Agent will watch for peaks in an event stream. When a peak is detected, the resulting Event will have a payload message of `message`. You can include extractions in the message, for example: `I saw a... |
| `Agents::PhantomJsCloudAgent` | integration | `every_12h` | Yes / Yes | This Agent generates [PhantomJs Cloud](https://phantomjscloud.com/) URLs that can be used to render JavaScript-heavy webpages for content extraction. |
| `Agents::PostAgent` | integration | `never` | Yes / Yes | Events look like this: |
| `Agents::PublicTransportAgent` | integration | `every_2m` | Yes / No | The Public Transport Request Agent generates Events based on NextBus GPS transit predictions. |
| `Agents::PushbulletAgent` | output | `none` | No / Yes | The Pushbullet agent sends pushes to a pushbullet device |
| `Agents::PushoverAgent` | output | `none` | No / Yes | The Pushover Agent receives and collects events and sends them via push notification to a user/group. |
| `Agents::RaindropBookmarksAgent` | input | `every_1h` | Yes / No | The Raindrop Bookmarks Agent watches Raindrop.io bookmarks and emits events for new raindrops. |
| `Agents::RaindropPublishAgent` | integration | `none` | Yes / Yes | The Raindrop Publish Agent saves links to Raindrop.io from incoming events. |
| `Agents::ReadFileAgent` | integration | `none` | Yes / Yes | Events look like: |
| `Agents::RssAgent` | input | `every_1d` | Yes / No | Events look like: |
| `Agents::S3Agent` | integration | `every_1h` | Yes / Yes | S3Agent Huginn automation agent. |
| `Agents::SchedulerAgent` | control | `none` | No / No | The Scheduler Agent periodically takes an action on target Agents according to a user-defined schedule. |
| `Agents::SentimentAgent` | integration | `none` | Yes / Yes | The Sentiment Agent generates `good-bad` (psychological valence or happiness index), `active-passive` (arousal), and `strong-weak` (dominance) score. It will output a value between 1 and 9. It will only work on Englis... |
| `Agents::ShellCommandAgent` | integration | `never` | Yes / Yes | The Shell Command Agent will execute commands on your local system, returning the output. |
| `Agents::SlackAgent` | output | `none` | No / Yes | The Slack Agent lets you receive events and send notifications to [Slack](https://slack.com/). |
| `Agents::StubhubAgent` | integration | `every_1d` | Yes / No | The StubHub Agent creates an event for a given StubHub Event. |
| `Agents::TelegramAgent` | output | `none` | No / Yes | The Telegram Agent receives and collects events and sends them via [Telegram](https://telegram.org/). |
| `Agents::ThreadsPublishAgent` | integration | `none` | Yes / Yes | The Threads Publish Agent publishes Threads posts from the events it receives. |
| `Agents::ThreadsUserAgent` | integration | `every_1h` | Yes / No | The Threads User Agent follows the posts created by a specific Threads user, or your authenticated Threads account by default. |
| `Agents::TriggerAgent` | filter | `none` | Yes / Yes | The Trigger Agent will watch for a specific value in an Event payload. |
| `Agents::TumblrLikesAgent` | integration | `every_1h` | Yes / Yes | The Tumblr Likes Agent checks for liked Tumblr posts from a specific blog. |
| `Agents::TumblrPublishAgent` | output | `none` | Yes / Yes | The Tumblr Publish Agent publishes Tumblr posts from the events it receives. |
| `Agents::TwilioAgent` | output | `none` | No / Yes | The Twilio Agent receives and collects events and sends them via text message (up to 160 characters) or gives you a call when scheduled. |
| `Agents::TwilioReceiveTextAgent` | output | `none` | Yes / No | TwilioReceiveTextAgent Huginn automation agent. |
| `Agents::TwitterActionAgent` | integration | `none` | Yes / Yes | The Twitter Action Agent is able to retweet or favorite tweets from the events it receives. |
| `Agents::TwitterFavorites` | integration | `every_1h` | Yes / No | The Twitter Favorites List Agent follows the favorites list of a specified Twitter user. |
| `Agents::TwitterPublishAgent` | integration | `none` | Yes / Yes | The Twitter Publish Agent publishes tweets from the events it receives. |
| `Agents::TwitterSearchAgent` | integration | `every_1h` | Yes / No | The Twitter Search Agent performs and emits the results of a specified Twitter search. |
| `Agents::TwitterStreamAgent` | integration | `none` | Yes / No | **This Agent is no longer functional and cannot be created.** |
| `Agents::TwitterUserAgent` | integration | `every_1h` | Yes / No | The Twitter User Agent either follows the timeline of a specific Twitter user or follows your own home timeline including both your tweets and tweets from people whom you are following. |
| `Agents::UserLocationAgent` | integration | `none` | Yes / Yes | Assuming you're using the iOS application, events look like this: |
| `Agents::WeatherAgent` | input | `8pm` | Yes / No | The Weather Agent creates an event for the day's weather at a given `location`. |
| `Agents::WebhookAgent` | input | `none` | Yes / No | WebhookAgent Huginn automation agent. |
| `Agents::WebsiteAgent` | input | `every_12h` | Yes / Yes | The Website Agent scrapes a website, XML document, or JSON feed and creates Events based on the results. |
| `Agents::WeiboPublishAgent` | output | `none` | Yes / Yes | The Weibo Publish Agent publishes posts from the events it receives. |
| `Agents::WeiboUserAgent` | integration | `every_1h` | Yes / No | The Weibo User Agent follows the timeline of a specified Weibo user. It uses this endpoint: http://open.weibo.com/wiki/2/statuses/user_timeline/en |
| `Agents::WitaiAgent` | integration | `none` | Yes / Yes | The `wit.ai` agent receives events, sends a text query to your `wit.ai` instance and generates outcome events. |
