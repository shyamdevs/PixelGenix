import test from "node:test";
import assert from "node:assert/strict";
import sitemap from "../app/sitemap.js";

const paths = async () => (await sitemap()).map(row => new URL(row.url).pathname);
const menu = [
  { slug: "blogs", href: "/menu/blogs", items: [
    { slug: "web", href: "/services/web" },
    { enabled: false, href: "/services/disabled" },
  ] },
  { slug: "blog-news", href: "/menu/blog-news" },
];
const post = { title: "Example", content: "Story", id: "a b", published: true };
const mock = (t, respond) => t.mock.method(globalThis, "fetch", async url => {
  const value = respond(new URL(url).pathname.split("/").pop());
  return value instanceof Response ? value : Response.json(value);
});

test("retry a temporary menu failure, include only public articles and valid links", async t => {
  let calls = 0;
  mock(t, key => {
    if (key === "menu") return ++calls === 1 ? new Response(null, {status:503}) : menu;
    if (key === "policies") return [{slug:"terms"}, null, {slug:"../private"}];
    if (key === "blog-news") return new Response(null,{status:404});
    return {pageContent:{blogs:[post, post, {...post,id:"draft",published:false},
      {...post,id:"faq",kind:"faq"},{...post,id:"unknown",published:undefined}]}};
  });
  assert.deepEqual(await paths(), ["/","/support","/menu/blogs","/services/web","/menu/blog-news","/blog/a%20b","/policies/terms"]);
  assert.equal(calls,2);
});

test("one failed blog and offline policies leave other sources intact", async t => {
  mock(t,key=>{
    if(key==="menu")return menu;
    if(key==="blogs")return {pageContent:{blogs:[post]}};
    throw new Error("offline");
  });
  const urls = await paths();
  assert.ok(urls.includes("/blog/a%20b") && urls.includes("/services/web"));
  assert.ok(!urls.some(url=>url.startsWith("/policies/")));
});

test("menu failure retains published policies",async t=>{
  mock(t,key=>key==="policies"?[{slug:"privacy"}]:null);
  assert.deepEqual(await paths(),["/","/support","/policies/privacy"]);
});

test("all sources offline still produces a minimal sitemap",async t=>{
  mock(t,()=>{throw new Error("offline")});
  assert.deepEqual(await paths(),["/","/support"]);
});
