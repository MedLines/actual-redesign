# Design system index

Every part, one line each: what it is for and when its neighbour fits better. Look here before you conclude that a part is missing. How to put parts together is in the `design-system` skill.

Everything is imported from `@/design-system`. The folder says the level:

- `composed/` holds finished pieces with a fixed layout, used by several screens.
- `primitives/` holds one element or React Aria part each, in our look.

Reach for a composed part first. Whole pages to start from are in `assemblies.stories.tsx`, in Storybook under Start here.

## Composed

### Page

- Arrival: The parts of a first page, one just after the other. Only for a page that people see once. `composed/Arrival`
- Switched: What a `Segmented` or a pair of arrows changes. The new content comes in from the side of the choice, while the old one fades. `composed/Switched`
- AppFrame: The window of the app: the sidebar or the tab bar, and the page beside it. `composed/AppFrame`
- PageHeader: The top of a page: its name, what it shows and what you can do. `composed/PageHeader`
- PageLayout: The frame of a page: its header, its cards and the column at the side. `composed/PageLayout`
- Sidebar: The column at the side of a wide window: the budget, its pages and its accounts. `composed/Sidebar`
- TabBar: The pages at the bottom of a phone. A wide window has the `Sidebar`. `composed/TabBar`

### Cards and lists

- ActionList: Actions under each other in a `Sheet`, where a menu would be on a wide window. `composed/ActionList`
- AmountSummary: The one big number of a card, with what it is and what it means. For several smaller ones use `Facts`. `composed/AmountSummary`
- CardGrid: Cards a person arranges: by dragging a card or its corner with the mouse, or with Alt and the arrows, and Shift for the size. Smaller windows show them in order. `composed/CardGrid`
- CardHeader: The title of a card, with its total and its actions. In a `Table`, where the totals line up with columns, use `TableGroupHeader`. `composed/CardHeader`
- ColumnPicker: Which columns a `Table` shows and in what order. It stands in a `Dialog`. `composed/ColumnPicker`
- Facts: A few names with their values. For things you can open or pick, use a `Table`. `composed/Facts`
- ItemList: Holds `ListItem`s, with their heading. With several columns to compare, use a `Table`. `composed/ItemList`
- ListItem: One thing on a phone or in a panel, where there is no room for columns: a picture, a name, an amount. `composed/ListItem`
- PickGrid: Picks one of many by its picture, in two columns: the category to move money to. Inside a field use `Autocomplete`. `composed/PickGrid`
- FieldRows: The fields of a form on a phone, as rows of one card with the labels at the left. On a wide window use a `Grid`. `composed/FieldRows`
- FieldPanel: More to set about the field above it, such as how often something repeats. `composed/FieldPanel`
- FieldLine: One line of a `FieldPanel`. `composed/FieldLine`
- SettingRow: One setting on a card: what it is, and the control that changes it. In a form the field brings its own label. `composed/SettingRow`
- SkeletonRows: Rows on a `Card` that are still loading, so the page keeps its shape. `composed/SkeletonRows`
- StepList: Instructions to follow in order, such as how to export from another app. `composed/StepList`

### Tools of a list

- FilterBar: The filters that are on, under the tools of a list. It draws the `FilterChip`s itself. `composed/FilterBar`
- FloatingBar: Keeps an amount and its buttons in sight while you work through a long list: reconciling, or a selection on a phone. `composed/FloatingBar`
- MonthStrip: Months beside each other, with the year where it changes. Picks the month a page shows. It fills the width it gets, and its arrows go on to earlier and later months. In a form use `MonthField`. `composed/MonthStrip`
- SelectionBar: What you can do with the picked rows. It stands where the `Toolbar` or the `TableHeader` stood. `composed/SelectionBar`
- Toolbar: The tools of a list on its card. While rows are picked, a `SelectionBar` takes its place. `composed/Toolbar`

### Messages

- Banner: A message about the whole budget at the top of a page, such as a sync that stopped, with the button that puts it right. `composed/Banner`
- EmptyState: What a card or a page says when there is nothing in it yet, or nothing was found. `composed/EmptyState`
- CornerNote: A few words that come once in the corner and stay until someone closes them. What someone just did goes in a `toast`, which comes first. `composed/CornerNote`
- Notice: Something on a card that asks for one action. About the whole budget use a `Banner`, about what you just did a `Toast`. `composed/Notice`
- StepIndicator: How far a tour is, in dots. `composed/StepIndicator`

### Charts

- BarList: Names with a bar and an amount, to compare them. For a value over time use `ColumnChart`. `composed/BarList`
- ChartLegend: What the colours of a chart mean. `BarList` and `ShareBar` name their parts themselves. `composed/ChartLegend`
- ColumnChart: One value for each day or month, standing on a line: a balance, the age of money. `composed/ColumnChart`
- ColumnLanes: A row of small columns for each category, each on its own scale, to see how several of them change. To compare their amounts use `BarList`. `composed/ColumnLanes`
- DonutChart: The parts of one total in a ring, for up to about six parts, with a `ChartLegend`. To compare parts, a `BarList` reads better. `composed/DonutChart`
- FlowChart: Where the money of a month went: what came in, the groups below it, and their categories below those. `composed/FlowChart`
- InOutChart: Money in above the line and money out below it, month by month, with the balance as a line when it is given. `composed/InOutChart`
- LineChart: Values over time as lines: several categories, or this month against the last. One value alone is a `ColumnChart`. `composed/LineChart`
- MonthCalendar: A month as a calendar, with what came in and went out each day, or what is due. To pick a date use `DateField`. `composed/MonthCalendar`
- ShareBar: One bar cut into the parts of a whole, with the parts listed below it. For parts that change over time use `StackedColumnChart`. `composed/ShareBar`
- OutcomeChart: Many possible futures as thin lines, with the ones that end well in colour. `composed/OutcomeChart`
- SparkColumns: A few tiny columns in a row of a list: which way it went. To read values use `ColumnChart`. `composed/SparkColumns`
- StackedColumnChart: The parts of a whole for each month or week, on top of each other. `composed/StackedColumnChart`

## Primitives

### Actions

- Button: Words you press. For an icon alone use `IconButton`, inside a sentence `TextLink`. `primitives/Button`
- FileButton: A button that asks for a file from this device. To also take a dropped file, use `FileDrop`. `primitives/FileButton`
- IconButton: A round button with an icon and no words. When the icon alone is not clear, use `Button`. `primitives/IconButton`
- PlainButton: Makes another part pressable without changing how it looks. For words use `Button` or `TextLink`. `primitives/PlainButton`
- TextLink: Words in a line of text that go somewhere or do something small. `primitives/TextLink`

### Text and pictures

- Amount: Money, always written the way the budget is set up. Its digits roll when it changes. The big one of a card is an `AmountSummary`, an amount inside a sentence comes from `useFormat`. `primitives/Amount`
- Badge: The state of a thing, such as Paid or Due today, or how many wait. For a transaction's own label use `Tag`. `primitives/Badge`
- CategoryIcon: The round picture of a category, a payee or an account. The name always stands beside it. `primitives/CategoryIcon`
- FormatProvider: Tells every part how this budget writes amounts and dates. The app sets it once, from the settings. One inside it changes only what it names. `useFormat` gives the same formatting for words with an amount or a date in them. `primitives/FormatProvider`
- Heading: The title of a page, a card or a group. `PageHeader`, `CardHeader` and `Dialog` bring their own. `primitives/Heading`
- Icon: A drawing beside a word. In a circle with a colour it is a `CategoryIcon`. It takes the colour of the text around it and says nothing to a screen reader. `iconNames` lists every name. `primitives/Icon`
- Kbd: A key on the keyboard, in help and in search. `primitives/Kbd`
- Markdown: Notes and text cards, which people write in Markdown. `primitives/Markdown`
- Skeleton: The place of something that is still loading. For rows on a card use `SkeletonRows`. `primitives/Skeleton`
- Tag: A label a person gave to transactions. For a state the app decides, use `Badge`. `primitives/Tag`
- Text: Any words that are not a heading, a label or an amount. `primitives/Text`

### Fields

- AmountField: Money you type. It also works out sums: `120 / 3 + 5`. What it cannot read stays in the field with an error. `primitives/AmountField`
- Autocomplete: Picks one from a long list by typing a part of its name: a payee, a category, an account. `primitives/Autocomplete`
- Calendar: A month of days to pick one from, with a step to the months of the year. `DateField` opens it. `primitives/Calendar`
- DateField: A date, typed the way the budget writes dates or picked from our calendar. `primitives/DateField`
- Field: A label above a control that has none of its own, such as `Segmented`. Text fields and dropdowns bring their label. `primitives/Field`
- FileDrop: Takes a file you drop on it or choose. The button alone is a `FileButton`. `primitives/FileDrop`
- MonthField: A month, for the range of a report. For a day use `DateField`. `primitives/MonthField`
- NumberField: A number that is not money: a percentage, a count of days. The arrows up and down change it. For money use `AmountField`. `primitives/NumberField`
- PasswordField: A password, with a button to see what was typed. `primitives/PasswordField`
- SearchField: Finds things while you type. To pick one thing for a field use `Autocomplete`. `primitives/SearchField`
- Select: Picks one from a list you can see at once. When the list is long enough to search, use `Autocomplete`. `primitives/Select`
- StepperField: An amount with a button to take some off and one to add some, for a budget. `primitives/StepperField`
- TextArea: Several lines of text, for a note. `primitives/TextArea`
- TextField: One line of text. For more lines use `TextArea`, for money `AmountField`. `primitives/TextField`

### Choices

- Checkbox: Picks things in a list, or says yes in a form. For a setting that works at once use `Switch`. `primitives/Checkbox`
- ChoiceList: One of a few choices that need a line of explanation. Without one, `Segmented` or `Select` is shorter. `primitives/ChoiceList`
- ChoiceTiles: Short choices that take more than one line: periods, or kinds of report. In one line, `Segmented` fits better. `primitives/ChoiceTiles`
- FilterChip: A filter that is on, inside a `FilterBar`. Press the words to change it, the cross to take it away. `primitives/FilterChip`
- HuePicker: Picks one of the eight data colours, for a tag. `primitives/HuePicker`
- MonthCount: How many months stand beside each other. `primitives/MonthCount`
- ReorderableList: A list a person puts in order: by dragging a handle, or with the keyboard. Enter on the handle picks a row up, the arrows move it, Enter puts it down. `primitives/ReorderableList`
- Segmented: Switches between a few ways to see or set the same thing. For parts of a page use `Tabs`. `primitives/Segmented`
- Switch: A setting that works the moment you change it. To pick rows or agree in a form use `Checkbox`. `primitives/Switch`
- Tabs: Parts of one page or card, one at a time. It looks like `Segmented`, and also joins the tab with what it shows. `primitives/Tabs`
- ThemePicker: Picks how the whole app looks, with a small picture of each theme. `primitives/ThemePicker`

### Menus and tips

- ContextMenu: Opens a menu where you right-click, hold a finger, or press the menu key. `primitives/ContextMenu`
- Menu: The actions behind three dots or a button with a chevron. To set a value use `Select`. `primitives/Menu`
- MenuDivider: A line in a `Menu`, before what deletes or closes. `primitives/MenuDivider`
- MenuItem: One action in a `Menu`. `primitives/MenuItem`
- MenuSection: Items of a `Menu` under a heading. `primitives/MenuSection`
- Tooltip: A short explanation on hover or focus. Never the only place something is said: a phone has no hover. `primitives/Tooltip`

### Over the page

- CommandPalette: Finds a page, an account, a transaction or an action from anywhere. It opens with the keyboard, so it appears at once. `primitives/CommandPalette`
- Dialog: Asks for something or shows something over the page, and comes up from the bottom on a phone. `primitives/Dialog`
- Popover: A small dialog beside what opened it, for a quick answer such as an amount. For a list of actions use `Menu`. `primitives/Popover`
- Sheet: Comes up from the bottom of a phone with facts and an `ActionList`. A form belongs in a `Dialog`, which does the same on a phone. `primitives/Sheet`
- SidePanel: Everything about one thing in a list, at the side of the page, so the list stays in sight. A sheet on a phone. To ask for something use a `Dialog`. `primitives/SidePanel`
- Toast: Says that something happened, `toast({ text: t('Saved') })`. Returns a function that takes it away. `Toaster` is the place where they appear; the app has one. `primitives/Toast`

### Rows and tables

- CategoryBar: How much of something there is: solid for what is there, ticks for the rest. Several under each other to compare are a `BarList`. `primitives/CategoryBar`
- ClearedMark: Whether the bank has confirmed a transaction. A press changes it. `primitives/ClearedMark`
- FavouriteButton: Keeps a payee at the top of the list. In a table the empty star shows when you point at the row. `primitives/FavouriteButton`
- MovableRow: Lets a row move by dragging it with the mouse, or with Alt and the arrow up or down: accounts, and the categories and groups of a budget. A list with handles is a `ReorderableList`. `primitives/MovableRow`
- Table: Things of one kind under each other in columns. The columns line up on every card inside it. On a phone, or with one value each, use an `ItemList`. `primitives/Table`
- TableAction: A row of a `Table` with one thing to press instead of cells: show more, or add one. `primitives/TableAction`
- TableEditRow: A row of a `Table` while you change it. Enter keeps the change, Escape forgets it. `primitives/TableEditRow`
- TableGroupHeader: The strip on top of a card inside a `Table`, with the name of the group and its totals. Outside a table use `CardHeader`. `primitives/TableGroupHeader`
- TableHeader: The names of the columns. A name you can press sorts by it. `primitives/TableHeader`
- TableRow: One thing in a `Table`. While it is edited, a `TableEditRow` takes its place. `primitives/TableRow`

### Navigation

- AccountItem: An account, a group of accounts or a total in the list of accounts, with its balance. `primitives/AccountItem`
- LinkProvider: Sends the `href` of every part through the router of the app. The app sets it once, and a screen only passes `href`. `primitives/LinkProvider`
- NavItem: One page in the sidebar. An account has its own part, `AccountItem`. `primitives/NavItem`
- ResizablePanel: A column at the side whose edge you drag, or move with the arrow keys. `primitives/ResizablePanel`

### Layout

- Card: The white surface that everything on a page stands on. Never one inside another. `primitives/Card`
- Divider: A thin line between two groups on one card. In a menu use `MenuDivider`. `primitives/Divider`
- Grid: Equal columns. For a page with a column at the side use `PageLayout`. For fields side by side in a form and for cards on a dashboard. `primitives/Grid`
- Inline: Puts things beside each other with the same space between them. `primitives/Inline`
- PullToRefresh: Syncs when you pull the page down from its top, on a touch screen. Keep a button that does the same. `primitives/PullToRefresh`
- Stack: Puts things under each other with the same space between them. `primitives/Stack`
- VisuallyHidden: Text for screen readers where the eye already has the answer. `primitives/VisuallyHidden`

## Values and hooks

- theme: the typed name of every colour, size, corner, shadow and space. Screens use only `theme.space` and `theme.size`, in layout. `theme`
- media: the widths and preferences the design reacts to, `media.phone` and `media.wide`. `theme`
- useHasSideColumn: Whether `side` of a `PageLayout` stands beside the cards. Where it does not, open details in a `SidePanel`. `useMedia`
- useIsRoomy: Whether long words on a button have room, such as `Assign to a category`. `useMedia`
- useIsPhone: whether the window is as narrow as a phone, to choose an `ItemList` over a `Table`. `useMedia`
- useRangeSelection: picks rows of a `Table`, with shift for everything in between, and gives the header its state. `useRangeSelection`
