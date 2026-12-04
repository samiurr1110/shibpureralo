# শিবপুরের আলো (ShibpurerAlo)

একটি বাংলা অনলাইন সংবাদ পোর্টাল। Cloudflare Pages-এ বিনামূল্যে চালানোর জন্য তৈরি।

## Cloudflare Pages-এর সেটিং

| সেটিং | মান |
|---|---|
| Framework preset | None |
| Build command | `npm run build` |
| Build output directory | `_site` |
| Environment variable | `NODE_VERSION` = `22` |

## খবর প্রকাশ

1. `আপনার-সাইট/admin` খুলুন।
2. **Sign In with Token** চাপুন এবং আপনার GitHub টোকেন দিন।
3. **সংবাদ → New** চাপুন, তারপর লিখে **Publish** চাপুন। এক-দুই মিনিটের মধ্যে খবর সাইটে দেখাবে।

`src/admin/config.yml` ফাইলের `repo:` লাইনে আপনার GitHub ইউজারনেম বসাতে হবে।
নমুনা সংবাদ ও নমুনা ছবি আসল খবর প্রকাশের আগে মুছে ফেলুন।
