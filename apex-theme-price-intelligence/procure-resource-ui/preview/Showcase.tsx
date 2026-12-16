import * as React from "react";
import { DollarSign, Users, FileText, TrendingUp } from "lucide-react";
import {
  Button, Badge, Input, FormField, Card, CardHeader, CardTitle, CardDescription,
  CardContent, CardFooter, Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
  Checkbox, RadioGroup, RadioGroupItem, Switch, Separator, Skeleton, Tooltip, TooltipTrigger,
  TooltipContent, TooltipProvider, Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter, DropdownMenu, DropdownMenuTrigger, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel, Tabs, TabsList, TabsTrigger,
  TabsContent, SegmentedControl, MultiSelect, SearchBox, Combobox, FilterGroup, Pagination,
  SettingsList, SettingsListItem, DataTable, KpiCard, StatCard, PageHeader, Section, EmptyState,
  Loading, PageLoader, DatePicker, DateRangePicker, TimePicker, MonthYearRangePicker,
  CategoryBadge, TrendIndicator, CommodityCard,
  BarChart, LineChart, AreaChart, DonutChart,
  type DataTableColumn,
} from "../src";

function Group({ title, children, row = true }: { title: string; children: React.ReactNode; row?: boolean }) {
  return (
    <section style={{ marginBottom: 28 }}>
      <h2 style={{ font: "600 12px Inter, sans-serif", textTransform: "uppercase", letterSpacing: "0.06em", color: "#6B7280", margin: "0 0 12px" }}>{title}</h2>
      <div style={{ background: "#fff", border: "1px solid #E5E7EB", borderRadius: 8, padding: 20, display: "flex", flexWrap: "wrap", gap: 16, alignItems: row ? "center" : "stretch", flexDirection: row ? "row" : "column" }}>
        {children}
      </div>
    </section>
  );
}

interface Row { id: string; name: string; service: string; seats: number; status: string; }
const services4 = ["Procure 360", "Sustainability", "FnF Intelligence", "Cost Model"];
const statuses = ["ACTIVE", "TRIAL", "EXPIRED"];
const rows: Row[] = Array.from({ length: 23 }, (_, i) => ({
  id: String(i + 1),
  name: `${["Acme", "Globex", "Initech", "Umbrella", "Stark", "Wayne"][i % 6]} Team ${i + 1}`,
  service: services4[i % 4],
  seats: 5 + ((i * 7) % 46),
  status: statuses[i % 3],
}));
const statusVariant = (s: string) => (s === "ACTIVE" ? "success" : s === "TRIAL" ? "warning" : "error") as const;
const cols: DataTableColumn<Row>[] = [
  { key: "name", header: "Name", render: (r) => (
    <div className="leading-tight">
      <p className="text-sm font-medium text-foreground">{r.name}</p>
      <p className="text-xs text-muted-foreground">{r.seats} seats</p>
    </div>
  ) },
  { key: "service", header: "Service" },
  { key: "seats", header: "Seats", align: "right", width: 110 },
  { key: "status", header: "Status", width: 130, render: (r) => <Badge variant={statusVariant(r.status)}>{r.status}</Badge> },
];

const barData = services4.map((s, i) => ({ service: s, spend: 120 + i * 60, savings: 30 + i * 20 }));
const lineData = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((m, i) => ({ month: m, price: 300 + Math.round(Math.sin(i) * 40) + i * 8 }));
const donutData = [
  { name: "Procure 360", value: 48 },
  { name: "Sustainability", value: 22 },
  { name: "FnF", value: 18 },
  { name: "Cost Model", value: 12 },
];

export function Showcase() {
  const [checked, setChecked] = React.useState<boolean | "indeterminate">(true);
  const [radio, setRadio] = React.useState("a");
  const [on, setOn] = React.useState(true);
  const [tab, setTab] = React.useState("overview");
  const [seg2, setSeg2] = React.useState("grant");
  const [seg3, setSeg3] = React.useState("inherit");
  const [ms, setMs] = React.useState<string[]>(["soda"]);
  const [search, setSearch] = React.useState("");
  const [combo, setCombo] = React.useState<string | null>("procure360");
  const [filters, setFilters] = React.useState<string[]>(["active"]);
  const [page, setPage] = React.useState(2);
  const [date, setDate] = React.useState<Date | undefined>(new Date(2026, 5, 21));
  const [range, setRange] = React.useState<{ from?: Date; to?: Date }>({ from: new Date(2026, 0, 1), to: new Date(2026, 5, 30) });
  const [time, setTime] = React.useState<string | undefined>("09:30");
  const [my, setMy] = React.useState({ from: { month: 0, year: 2026 }, to: { month: 5, year: 2026 } });

  const services = [
    { label: "Procure 360", value: "procure360" },
    { label: "Sustainability", value: "sustainability" },
    { label: "FnF Intelligence", value: "fnf" },
    { label: "Cost Model", value: "cost" },
  ];
  const materials = [
    { label: "Soda Ash", value: "soda" },
    { label: "Caustic Soda", value: "caustic" },
    { label: "Calcium Carbonate", value: "calcium" },
    { label: "Sodium Bicarbonate", value: "bicarb" },
    { label: "Hydrogen Peroxide", value: "h2o2" },
    { label: "Titanium Dioxide", value: "tio2" },
    { label: "Ammonium Nitrate", value: "annit" },
    { label: "Phosphoric Acid", value: "h3po4" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#F5F6FA", color: "#111827" }}>
      <div style={{ background: "#fff", borderBottom: "1px solid #E5E7EB", padding: "20px 32px" }}>
        <PageHeader title="@procure-resource/ui — Brand-kit component library" description="v1.0.0 · shadcn sizing (client-approved) · brand colors">
          <Button variant="outline">Docs</Button>
          <Button>Primary action</Button>
        </PageHeader>
      </div>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: 32 }}>

        <Group title="Buttons">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
          <Button disabled>Disabled</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
        </Group>

        <Group title="Badges & status pills">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="success">Active</Badge>
          <Badge variant="warning">Trial</Badge>
          <Badge variant="error">Expired</Badge>
          <Badge variant="info">Info</Badge>
          <Badge variant="destructive">Destructive</Badge>
          <Badge variant="outline">Outline</Badge>
          <CategoryBadge label="Chemicals" />
        </Group>

        <Group title="Inputs / FormField / Select / Combobox / MultiSelect / Search" row={false}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
            <FormField label="Subscription name" required helper="Shown in the team list">
              <Input placeholder="Acme Procurement — Q2 2026" />
            </FormField>
            <FormField label="Token budget" helper="Integer — use the steppers">
              <Input type="number" defaultValue={5000000} step={100000} min={0} />
            </FormField>
            <FormField label="Service">
              <Select defaultValue="procure360">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {services.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Combobox (searchable)">
              <Combobox options={services} value={combo} onChange={setCombo} placeholder="Pick a service…" />
            </FormField>
            <FormField label="Multi-select (1 = value · N = count)">
              <MultiSelect variant="counter" options={materials} value={ms} onChange={setMs} placeholder="Pick materials…" />
            </FormField>
            <FormField label="Search">
              <SearchBox value={search} onValueChange={setSearch} placeholder="Search…" shortcut={["⌘", "K"]} />
            </FormField>
          </div>
        </Group>

        <Group title="Selection controls">
          <label style={{ display: "flex", gap: 8, alignItems: "center" }} className="text-sm"><Checkbox checked={checked} onCheckedChange={(c) => setChecked(c)} /> Checkbox</label>
          <Button variant="ghost" size="sm" onClick={() => setChecked("indeterminate")}>set indeterminate</Button>
          <RadioGroup value={radio} onValueChange={setRadio} style={{ display: "flex", gap: 16 }}>
            <label style={{ display: "flex", gap: 6, alignItems: "center" }} className="text-sm"><RadioGroupItem value="a" /> Option A</label>
            <label style={{ display: "flex", gap: 6, alignItems: "center" }} className="text-sm"><RadioGroupItem value="b" /> Option B</label>
          </RadioGroup>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <Switch size="sm" checked={on} onCheckedChange={setOn} />
            <Switch size="md" checked={on} onCheckedChange={setOn} />
            <Switch size="lg" checked={on} onCheckedChange={setOn} />
          </div>
        </Group>

        <Group title="Segmented control (permission control)">
          <div><div className="mb-1.5 text-xs text-muted-foreground">By role (2-seg)</div><SegmentedControl mode="2seg" value={seg2} onValueChange={setSeg2} /></div>
          <div><div className="mb-1.5 text-xs text-muted-foreground">By user / team (3-seg)</div><SegmentedControl mode="3seg" value={seg3} onValueChange={setSeg3} /></div>
        </Group>

        <Group title="Tabs" row={false}>
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="bundle">Bundle</TabsTrigger>
              <TabsTrigger value="members">Members</TabsTrigger>
            </TabsList>
            <TabsContent value="overview"><p className="text-sm text-muted-foreground pt-3">Overview content.</p></TabsContent>
            <TabsContent value="bundle"><p className="text-sm text-muted-foreground pt-3">Bundle content.</p></TabsContent>
            <TabsContent value="members"><p className="text-sm text-muted-foreground pt-3">Members content.</p></TabsContent>
          </Tabs>
        </Group>

        <Group title="Overlays + tooltip">
          <Dialog>
            <DialogTrigger asChild><Button variant="outline">Open dialog</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>New custom plan</DialogTitle><DialogDescription>Create a team-scoped plan.</DialogDescription></DialogHeader>
              <FormField label="Plan name" required><Input placeholder="Acme Premium" /></FormField>
              <DialogFooter><Button variant="outline">Cancel</Button><Button>Create</Button></DialogFooter>
            </DialogContent>
          </Dialog>
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="outline">Dropdown</Button></DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem>Edit</DropdownMenuItem>
              <DropdownMenuItem>Duplicate</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Deactivate</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <TooltipProvider><Tooltip><TooltipTrigger asChild><Button variant="ghost">Hover me</Button></TooltipTrigger><TooltipContent>Tooltip</TooltipContent></Tooltip></TooltipProvider>
        </Group>

        <Group title="DataTable (AG Grid — search · sort · CSV export · pagination)" row={false}>
          <DataTable
            title="Subscriptions"
            columns={cols}
            data={rows}
            getRowId={(r) => r.id}
            pageSize={10}
            rowActions={() => <Button variant="link" size="sm">Open →</Button>}
          />
        </Group>

        <Group title="Charts (recharts · brand palette)" row={false}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Card><CardHeader><CardTitle className="text-base">Spend by service</CardTitle></CardHeader><CardContent><BarChart data={barData} index="service" categories={["spend", "savings"]} height={240} showLegend /></CardContent></Card>
            <Card><CardHeader><CardTitle className="text-base">Price trend</CardTitle></CardHeader><CardContent><LineChart data={lineData} index="month" categories={["price"]} height={240} /></CardContent></Card>
            <Card><CardHeader><CardTitle className="text-base">Volume (area)</CardTitle></CardHeader><CardContent><AreaChart data={lineData} index="month" categories={["price"]} height={240} /></CardContent></Card>
            <Card><CardHeader><CardTitle className="text-base">Subscription mix</CardTitle></CardHeader><CardContent><DonutChart data={donutData} height={240} /></CardContent></Card>
          </div>
        </Group>

        <Group title="KPI / Stat cards (procure360 pattern)" row={false}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16 }}>
            <StatCard label="Total spend" value="$2.4M" change={8.2} icon={DollarSign} tone="brand" />
            <StatCard label="Active suppliers" value="1,284" change={3.1} icon={Users} tone="success" />
            <StatCard label="Open RFQs" value="42" change={-1.4} icon={FileText} tone="warning" />
            <StatCard label="Savings %" value="12.6%" change={2.0} icon={TrendingUp} tone="info" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
            <KpiCard label="Token usage" value="512K / 1M" tone="warning" progress={{ value: 760, max: 1000 }} subLabel="76% of cap" />
            <KpiCard label="Seats" value="48 / 50" tone="error" progress={{ value: 48, max: 50 }} subLabel="2 seats left" />
            <KpiCard label="Storage" value="64 / 100 GB" progress={{ value: 64, max: 100 }} subLabel="healthy" />
          </div>
        </Group>

        <Group title="Date / time pickers">
          <DatePicker value={date} onChange={setDate} />
          <DateRangePicker value={range} onChange={setRange} />
          <TimePicker value={time} onChange={setTime} />
          <MonthYearRangePicker value={my} onChange={setMy} />
        </Group>

        <Group title="Pagination + filters + settings" row={false}>
          <Pagination variant="numbered" page={page} total={142} pageSize={20} onPageChange={setPage} />
          <Pagination variant="rows" page={page} total={142} pageSize={20} onPageChange={setPage} onPageSizeChange={() => {}} />
          <FilterGroup title="Status" options={[{ label: "Active", value: "active", count: 12 }, { label: "Trial", value: "trial", count: 3 }, { label: "Expired", value: "expired", count: 1 }]} value={filters} onChange={setFilters} />
          <SettingsList>
            <SettingsListItem title="Email notifications" description="Send a digest when a request needs you"><Switch checked={on} onCheckedChange={setOn} /></SettingsListItem>
            <SettingsListItem title="Auto-approve trusted actors" description="Skip the queue for trusted requesters"><Switch /></SettingsListItem>
          </SettingsList>
        </Group>

        <Group title="Domain + feedback">
          <div style={{ width: 280 }}><CommodityCard name="Soda Ash" category="Chemicals" value="€312/MT" trend={{ direction: "up", value: "+2.4%" }} /></div>
          <div style={{ width: 280 }}><CommodityCard name="Caustic Soda" category="Chemicals" value="€480/MT" trend={{ direction: "down", value: "-1.1%" }} locked /></div>
          <TrendIndicator direction="up" value="+2.4%" />
          <TrendIndicator direction="down" value="-1.1%" />
          <Loading label="Loading…" />
          <div style={{ width: 200 }}><Skeleton className="h-4 mb-2" /><Skeleton className="h-4 w-3/5" /></div>
        </Group>

        <Group title="EmptyState" row={false}>
          <EmptyState title="No subscriptions yet" description="Add a service subscription to this team to get started." actionLabel="+ Add subscription" onAction={() => {}} />
        </Group>

        <Section title="Section heading" description="A titled content section primitive.">
          <Card><CardHeader><CardTitle>Card title</CardTitle><CardDescription>Card description text.</CardDescription></CardHeader><CardContent><p className="text-sm text-muted-foreground">Card body content.</p></CardContent><CardFooter><Button variant="outline">Action</Button></CardFooter></Card>
        </Section>

        <Group title="PageLoader (isolated gradient)" row={false}>
          <div style={{ position: "relative", height: 160, border: "1px solid #E5E7EB", borderRadius: 8, overflow: "hidden" }}>
            <PageLoader message="Loading the workspace…" className="min-h-0 h-full" />
          </div>
        </Group>

      </div>
    </div>
  );
}
