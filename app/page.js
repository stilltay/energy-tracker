"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Trash2, Plus, Search } from "lucide-react";
import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

const LS_KEY = "energy_tracker_entries_v1";

function isoDateTimeLocal(d = new Date()) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
}

function clampEnergy(n) {
  const x = Number(n);
  if (Number.isNaN(x)) return 0;
  return Math.max(-3, Math.min(3, x));
}

function energyLabel(v) {
  const map = {
    "3": "Highly energized / alive",
    "2": "Energized",
    "1": "Slightly energized",
    "0": "Neutral",
    "-1": "Slight drain",
    "-2": "Draining",
    "-3": "Very draining",
  };
  return map[String(v)] ?? "";
}

function uid() {
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

const ROLE_OPTIONS = [
  "Connector",
  "Listener",
  "Observer",
  "Encourager",
  "Question asker",
  "Guide",
  "Other",
];

const CATEGORY_OPTIONS = [
  "Conversation",
  "Learning",
  "Movement",
  "Work",
  "Family",
  "Admin",
  "Rest",
  "Community",
  "Other",
];

export default function Page() {
  const [entries, setEntries] = useState([]);
  const [tab, setTab] = useState("log");

  const [when, setWhen] = useState(isoDateTimeLocal());
  const [activity, setActivity] = useState("");
  const [category, setCategory] = useState("Conversation");
  const [role, setRole] = useState("Listener");
  const [energy, setEnergy] = useState(0);
  const [why, setWhy] = useState("");

  const [query, setQuery] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) setEntries(parsed);
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(entries));
  }, [entries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries
      .slice()
      .sort((a, b) => new Date(b.when) - new Date(a.when))
      .filter((e) => {
        return (
          !q ||
          (e.activity || "").toLowerCase().includes(q) ||
          (e.why || "").toLowerCase().includes(q) ||
          (e.category || "").toLowerCase().includes(q) ||
          (e.role || "").toLowerCase().includes(q)
        );
      });
  }, [entries, query]);

  function resetForm() {
    setWhen(isoDateTimeLocal());
    setActivity("");
    setCategory("Conversation");
    setRole("Listener");
    setEnergy(0);
    setWhy("");
  }

  function addEntry() {
    const a = activity.trim();
    if (!a) return;

    const newEntry = {
      id: uid(),
      when: new Date(when).toISOString(),
      activity: a,
      category,
      role,
      energy: clampEnergy(energy),
      why: why.trim(),
    };

    setEntries((prev) => [newEntry, ...prev]);
    resetForm();
  }

  function removeEntry(id) {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }

  const chartData = useMemo(() => {
    return entries
      .slice()
      .sort((a, b) => new Date(a.when) - new Date(b.when))
      .map((e) => ({
        date: new Date(e.when).toLocaleDateString(),
        energy: e.energy,
      }));
  }, [entries]);

  const energyBadge = (v) => {
    const n = Number(v);
    const text = n > 0 ? `+${n}` : `${n}`;
    return (
      <Badge
        variant={n > 0 ? "default" : n < 0 ? "destructive" : "secondary"}
        className="rounded-full px-3 py-1 text-sm"
      >
        {text}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen w-full bg-background">
      <div className="mx-auto w-full max-w-md p-4">
        <h1 className="text-2xl font-semibold mb-4">Energy Tracker</h1>

        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="log">Log</TabsTrigger>
            <TabsTrigger value="review">Review</TabsTrigger>
          </TabsList>

          <TabsContent value="log" className="mt-4">
            <Card>
              <CardContent className="p-4 space-y-4">
                <div>
                  <Label>When</Label>
                  <Input
                    type="datetime-local"
                    value={when}
                    onChange={(e) => setWhen(e.target.value)}
                  />
                </div>

                <div>
                  <Label>Activity</Label>
                  <Input
                    value={activity}
                    onChange={(e) => setActivity(e.target.value)}
                    placeholder="Lunch with friend"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Category</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORY_OPTIONS.map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Role</Label>
                    <Select value={role} onValueChange={setRole}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ROLE_OPTIONS.map((r) => (
                          <SelectItem key={r} value={r}>{r}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label>Energy ({energy})</Label>
                  <input
                    type="range"
                    min={-3}
                    max={3}
                    value={energy}
                    onChange={(e) => setEnergy(Number(e.target.value))}
                    className="w-full"
                  />
                  <div className="text-sm text-muted-foreground">
                    {energyLabel(energy)}
                  </div>
                </div>

                <div>
                  <Label>Why?</Label>
                  <Textarea
                    value={why}
                    onChange={(e) => setWhy(e.target.value)}
                  />
                </div>

                <Button onClick={addEntry} className="w-full">
                  <Plus className="mr-2 h-4 w-4" /> Add Entry
                </Button>
              </CardContent>
            </Card>

            <div className="mt-4">
              <div className="flex items-center gap-2 mb-2">
                <Search className="h-4 w-4" />
                <Input
                  placeholder="Search entries"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                {filtered.map((e) => (
                  <motion.div
                    key={e.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border rounded-lg p-3 flex justify-between"
                  >
                    <div>
                      <div className="font-medium flex gap-2 items-center">
                        {e.activity} {energyBadge(e.energy)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(e.when).toLocaleString()}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {e.category} • {e.role}
                      </div>
                      {e.why && (
                        <div className="text-sm text-muted-foreground">{e.why}</div>
                      )}
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeEntry(e.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </motion.div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="review" className="mt-4">
            <Card>
              <CardContent className="p-4">
                <div className="text-sm mb-3">Energy trend</div>

                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis domain={[-3, 3]} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="energy"
                        strokeWidth={2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
