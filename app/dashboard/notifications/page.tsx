"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { fetchUsers, type User } from "@/lib/api/users";
import { sendBroadcast, type BroadcastSummary } from "@/lib/api/notifications";
import { Bell, Search, Send, Users, X } from "lucide-react";

const DESTINATIONS = [
  { value: "/notifications", label: "Notifications inbox" },
  { value: "/wallet", label: "Wallet" },
  { value: "/wallet/fund", label: "Fund wallet" },
  { value: "/finance/plans", label: "Installment plans" },
  { value: "/finance/applications", label: "Applications" },
  { value: "/finance/direct-debit/setup", label: "Direct debit setup" },
  { value: "/marketplace", label: "Marketplace" },
  { value: "/explore", label: "Explore" },
  { value: "/orders", label: "Orders" },
  { value: "/cart", label: "Cart" },
  { value: "/account", label: "Account" },
  { value: "custom", label: "Custom path…" },
] as const;

export default function NotificationsPage() {
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [destination, setDestination] = useState<string>("/notifications");
  const [customRoute, setCustomRoute] = useState("");
  const route = destination === "custom" ? customRoute.trim() : destination;
  const [audience, setAudience] = useState<"all" | "selected">("all");
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<User[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<User[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [sending, setSending] = useState(false);
  const [lastSent, setLastSent] = useState<BroadcastSummary | null>(null);

  useEffect(() => {
    if (audience !== "selected" || search.trim().length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    const t = setTimeout(async () => {
      try {
        const res = await fetchUsers({ search: search.trim(), limit: 10 });
        setResults(res.data.filter((u) => !selected.some((s) => s.id === u.id)));
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 350);
    return () => clearTimeout(t);
  }, [search, audience, selected]);

  const targetCount = audience === "all" ? null : selected.length;
  const canSend = title.trim().length > 0 && message.trim().length > 0 && (audience === "all" || selected.length > 0) && !sending;

  const send = async () => {
    setSending(true);
    try {
      const summary = await sendBroadcast({
        title: title.trim(),
        message: message.trim(),
        type: "announcement",
        ...(route.trim() ? { route: route.trim() } : {}),
        ...(audience === "all" ? { all: true } : { userIds: selected.map((u) => u.id) }),
      });
      setLastSent(summary);
      setConfirming(false);
      toast({ title: "Announcement sent", description: `Reached ${summary.recipients} user${summary.recipients === 1 ? "" : "s"} (${summary.pushesQueued} pushes queued).` });
    } catch (error) {
      toast({ title: "Couldn't send", description: error instanceof Error ? error.message : "Something went wrong", variant: "destructive" });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
        <p className="text-muted-foreground">Send push + in-app announcements to everyone or to specific users.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Compose</CardTitle>
            <CardDescription>Users get an in-app notification and a push if they have the app installed.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title ({title.length}/100)</Label>
              <Input id="title" placeholder="e.g. Weekend rent discount" value={title} maxLength={100} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="message">Message ({message.length}/1000)</Label>
              <Textarea id="message" placeholder="What should users know?" rows={4} maxLength={1000} value={message} onChange={(e) => setMessage(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="destination">Opens in app (optional)</Label>
              <Select value={destination} onValueChange={setDestination}>
                <SelectTrigger id="destination">
                  <SelectValue placeholder="Choose where the tap opens" />
                </SelectTrigger>
                <SelectContent>
                  {DESTINATIONS.map((d) => (
                    <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {destination === "custom" && (
                <Input
                  placeholder="/property/details/abc"
                  value={customRoute}
                  onChange={(e) => setCustomRoute(e.target.value)}
                />
              )}
              <p className="text-xs text-muted-foreground">For a specific listing, order or plan, pick Custom path and paste its route, e.g. /property/details/abc.</p>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Audience</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <Button type="button" variant={audience === "all" ? "default" : "outline"} onClick={() => setAudience("all")}>
                  <Users className="mr-2 h-4 w-4" /> Everyone
                </Button>
                <Button type="button" variant={audience === "selected" ? "default" : "outline"} onClick={() => setAudience("selected")}>
                  <Bell className="mr-2 h-4 w-4" /> Selected
                </Button>
              </div>
              {audience === "selected" && (
                <>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input className="pl-8" placeholder="Search by name or email (min 2 chars)" value={search} onChange={(e) => setSearch(e.target.value)} />
                  </div>
                  {searching && <p className="text-xs text-muted-foreground">Searching…</p>}
                  {results.length > 0 && (
                    <div className="max-h-48 space-y-1 overflow-y-auto rounded-md border p-2">
                      {results.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-sm hover:bg-muted"
                          onClick={() => { setSelected((s) => [...s, u]); setSearch(""); }}
                        >
                          <span className="truncate">{u.first_name} {u.last_name} <span className="text-muted-foreground">· {u.email}</span></span>
                        </button>
                      ))}
                    </div>
                  )}
                  {selected.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {selected.map((u) => (
                        <Badge key={u.id} variant="secondary" className="flex items-center gap-1 py-1">
                          {u.first_name} {u.last_name}
                          <X className="h-3 w-3 cursor-pointer" onClick={() => setSelected((s) => s.filter((x) => x.id !== u.id))} />
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">No users picked yet.</p>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Send</CardTitle>
              <CardDescription>
                {audience === "all" ? "Every user gets this." : targetCount ? `${targetCount} user${targetCount === 1 ? "" : "s"} will get this.` : "Pick at least one user."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!confirming ? (
                <Button className="w-full" disabled={!canSend} onClick={() => setConfirming(true)}>
                  <Send className="mr-2 h-4 w-4" /> Review & send
                </Button>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm">
                    Send <strong>“{title.trim()}”</strong> to {audience === "all" ? <strong>everyone</strong> : <strong>{targetCount} user{targetCount === 1 ? "" : "s"}</strong>}?
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1" onClick={() => setConfirming(false)}>Back</Button>
                    <Button className="flex-1" disabled={!canSend || sending} onClick={send}>{sending ? "Sending…" : "Confirm send"}</Button>
                  </div>
                </div>
              )}
              {lastSent && (
                <p className="mt-3 text-xs text-muted-foreground">
                  Last send: {lastSent.recipients} recipients, {lastSent.pushesQueued} pushes queued
                  {lastSent.pushBatchesFailed ? `, ${lastSent.pushBatchesFailed} failed` : ""}.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
