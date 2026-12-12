local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Players = game:GetService("Players")
local StarterGui = game:GetService("StarterGui")
local RunService = game:GetService("RunService")

local player = Players.LocalPlayer

local function waitFor(parent, name)
	local found = parent:FindFirstChild(name)
	if found then return found end
	found = parent:WaitForChild(name, 10)
	if not found then
		warn("[GT3UI] Brak obiektu: " .. name)
	end
	return found
end

local GT3 = waitFor(ReplicatedStorage, "GT3")
if not GT3 then return end
local RequestCar = waitFor(GT3, "RequestCar")
local EnterRace = waitFor(GT3, "EnterRace")
local CurrentTrack = waitFor(GT3, "CurrentTrack")
local TrackTimeLeft = waitFor(GT3, "TrackTimeLeft")
local TrackUpdate = waitFor(GT3, "TrackUpdate")
local CarList = waitFor(GT3, "CarList")
local SessionCommand = waitFor(GT3, "SessionCommand")
local SessionUpdate = waitFor(GT3, "SessionUpdate")
local SessionState = waitFor(GT3, "SessionState")
local SessionHost = waitFor(GT3, "SessionHost")

-- Zastępcze obiekty awaryjne, żeby interfejs zawsze się zbudował
if not CurrentTrack then
	CurrentTrack = Instance.new("StringValue")
	CurrentTrack.Value = "?"
end
if not TrackTimeLeft then
	TrackTimeLeft = Instance.new("IntValue")
end
if not CarList then
	CarList = Instance.new("Folder")
end
if not SessionState then
	SessionState = Instance.new("StringValue")
	SessionState.Value = "IDLE"
end
if not SessionHost then
	SessionHost = Instance.new("StringValue")
end

-- // Ukryj standardowe elementy interfejsu Roblox (zostawiamy tylko czat)
for _, coreType in {
	Enum.CoreGuiType.PlayerList,
	Enum.CoreGuiType.Health,
	Enum.CoreGuiType.Backpack,
	Enum.CoreGuiType.EmotesMenu,
	Enum.CoreGuiType.SelfView,
} do
	pcall(function()
		StarterGui:SetCoreGuiEnabled(coreType, false)
	end)
end

-- // Motyw (ACC-like)
local COLOR_BG = Color3.fromRGB(12, 12, 14)
local COLOR_PANEL = Color3.fromRGB(20, 21, 24)
local COLOR_PANEL2 = Color3.fromRGB(30, 31, 36)
local COLOR_LINE = Color3.fromRGB(48, 49, 55)
local COLOR_ACCENT = Color3.fromRGB(255, 72, 0)
local COLOR_GREEN = Color3.fromRGB(0, 190, 110)
local COLOR_RED = Color3.fromRGB(255, 60, 60)
local COLOR_TEXT = Color3.fromRGB(238, 238, 240)
local COLOR_DIM = Color3.fromRGB(135, 137, 143)

local FONT_MAIN = Enum.Font.Gotham
local FONT_BOLD = Enum.Font.GothamBold
local FONT_BLACK = Enum.Font.GothamBlack

local function addCorner(parent, radius)
	local c = Instance.new("UICorner")
	c.CornerRadius = UDim.new(0, radius)
	c.Parent = parent
end

local function addStroke(parent, color, thickness, transparency)
	local s = Instance.new("UIStroke")
		s.Color = color
		s.Thickness = thickness
		s.Transparency = transparency or 0
		s.Parent = parent
end

local function formatTime(seconds)
	seconds = math.max(0, math.floor(seconds))
	local m = math.floor(seconds / 60)
	local s = seconds % 60
	return string.format("%d:%02d", m, s)
end

-- Oznaczenia marek (na razie kolorowe inicjały - docelowo prawdziwe loga)
local BRANDS = {
	Porsche = { letter = "P", color = Color3.fromRGB(230, 35, 35) },
	Lamborghini = { letter = "L", color = Color3.fromRGB(215, 175, 45) },
	McLaren = { letter = "M", color = Color3.fromRGB(255, 130, 20) },
	Audi = { letter = "A", color = Color3.fromRGB(170, 180, 190) },
}

local function brandFor(carName)
	if not carName or carName == "" then
		return { letter = "?", color = Color3.fromRGB(120, 120, 140) }
	end
	for brand, info in pairs(BRANDS) do
		if string.find(string.lower(carName), string.lower(brand), 1, true) then
			return info
		end
	end
	return { letter = string.sub(carName, 1, 1), color = Color3.fromRGB(120, 120, 140) }
end

local gui = Instance.new("ScreenGui")
gui.Name = "GT3UI"
gui.DisplayOrder = 100
gui.ResetOnSpawn = false
gui.IgnoreGuiInset = true
gui.Parent = player:WaitForChild("PlayerGui")

local raceStartTime = nil
local currentSeat = nil

-- =====================================================================
-- // TOAST (krótkie komunikaty)
-- =====================================================================
local toast = Instance.new("Frame")
toast.Name = "Toast"
toast.AnchorPoint = Vector2.new(0.5, 0)
toast.Position = UDim2.new(0.5, 0, 0, 96)
toast.Size = UDim2.new(0, 420, 0, 44)
toast.BackgroundColor3 = COLOR_PANEL
toast.BackgroundTransparency = 0.08
toast.Visible = false
toast.ZIndex = 30
toast.Parent = gui
addStroke(toast, COLOR_LINE, 1, 0)

local toastBar = Instance.new("Frame")
toastBar.Size = UDim2.new(0, 4, 1, 0)
toastBar.BackgroundColor3 = COLOR_ACCENT
toastBar.ZIndex = 31
toastBar.Parent = toast

local toastText = Instance.new("TextLabel")
toastText.Position = UDim2.new(0, 18, 0, 0)
toastText.Size = UDim2.new(1, -28, 1, 0)
toastText.BackgroundTransparency = 1
toastText.TextColor3 = COLOR_TEXT
toastText.Font = FONT_BOLD
toastText.TextSize = 16
toastText.TextXAlignment = Enum.TextXAlignment.Left
toastText.TextTruncate = Enum.TextTruncate.AtEnd
toastText.Text = ""
toastText.ZIndex = 31
toastText.Parent = toast

local toastToken = 0
local function showToast(text)
	toastToken += 1
	local myToken = toastToken
	toastText.Text = text
	toast.Visible = true
	task.delay(2.5, function()
		if toastToken == myToken then
			toast.Visible = false
		end
	end)
end

-- =====================================================================
-- // MENU PRZEDWYŚCIGOWE (pełny ekran, styl ACC)
-- =====================================================================
local menu = Instance.new("Frame")
menu.Name = "MainMenu"
menu.Size = UDim2.new(1, 0, 1, 0)
menu.BackgroundColor3 = COLOR_BG
menu.ZIndex = 10
menu.Visible = true
menu.Parent = gui

local menuGradient = Instance.new("UIGradient")
menuGradient.Rotation = 115
menuGradient.Color = ColorSequence.new(
	Color3.fromRGB(20, 20, 24),
	Color3.fromRGB(10, 10, 12)
)
menuGradient.Parent = menu

-- Logo w lewym górnym rogu
local logoBox = Instance.new("Frame")
logoBox.Position = UDim2.new(0, 24, 0, 24)
logoBox.Size = UDim2.new(0, 64, 0, 34)
logoBox.BackgroundColor3 = COLOR_ACCENT
logoBox.ZIndex = 11
logoBox.Parent = menu

local logoText = Instance.new("TextLabel")
logoText.Size = UDim2.new(1, 0, 1, 0)
logoText.BackgroundTransparency = 1
logoText.TextColor3 = Color3.fromRGB(15, 15, 15)
logoText.Font = FONT_BLACK
logoText.TextSize = 20
logoText.Text = "GT3"
logoText.ZIndex = 12
logoText.Parent = logoBox

local logoSub = Instance.new("TextLabel")
logoSub.Position = UDim2.new(0, 98, 0, 24)
logoSub.Size = UDim2.new(0, 320, 0, 34)
logoSub.BackgroundTransparency = 1
logoSub.TextColor3 = COLOR_TEXT
logoSub.Font = FONT_BOLD
logoSub.TextSize = 15
logoSub.TextXAlignment = Enum.TextXAlignment.Left
logoSub.Text = "WORLD CHALLENGE"
logoSub.ZIndex = 11
logoSub.Parent = menu

-- Duży tytuł
local title = Instance.new("TextLabel")
title.AnchorPoint = Vector2.new(0.5, 0)
title.Position = UDim2.new(0.5, 0, 0, 78)
title.Size = UDim2.new(1, -40, 0, 58)
title.BackgroundTransparency = 1
title.TextColor3 = COLOR_TEXT
title.Font = FONT_BLACK
title.TextSize = 52
title.Text = "ROBLOX GT3"
title.ZIndex = 11
title.Parent = menu

local titleSub = Instance.new("TextLabel")
titleSub.AnchorPoint = Vector2.new(0.5, 0)
titleSub.Position = UDim2.new(0.5, 0, 0, 140)
titleSub.Size = UDim2.new(1, -40, 0, 24)
titleSub.BackgroundTransparency = 1
titleSub.TextColor3 = COLOR_ACCENT
titleSub.Font = FONT_BOLD
titleSub.TextSize = 18
titleSub.Text = "W O R L D   C H A L L E N G E"
titleSub.ZIndex = 11
titleSub.Parent = menu

local menuTrackLabel = Instance.new("TextLabel")
menuTrackLabel.AnchorPoint = Vector2.new(0.5, 0)
menuTrackLabel.Position = UDim2.new(0.5, 0, 0, 170)
menuTrackLabel.Size = UDim2.new(1, -40, 0, 22)
menuTrackLabel.BackgroundTransparency = 1
menuTrackLabel.TextColor3 = COLOR_DIM
menuTrackLabel.Font = FONT_MAIN
menuTrackLabel.TextSize = 15
menuTrackLabel.Text = "TOR: " .. string.upper(CurrentTrack.Value)
menuTrackLabel.ZIndex = 11
menuTrackLabel.Parent = menu

-- Lista opcji po lewej (jak w ACC)
local column = Instance.new("Frame")
column.Name = "MenuColumn"
column.AnchorPoint = Vector2.new(0, 0.5)
column.Position = UDim2.new(0, 90, 0.58, 0)
column.Size = UDim2.new(0, 380, 0, 0)
column.AutomaticSize = Enum.AutomaticSize.Y
column.BackgroundTransparency = 1
column.ZIndex = 11
column.Parent = menu

local columnLayout = Instance.new("UIListLayout")
columnLayout.Padding = UDim.new(0, 6)
columnLayout.SortOrder = Enum.SortOrder.LayoutOrder
columnLayout.Parent = column

-- Status wybranego samochodu
local carStatus = Instance.new("TextLabel")
carStatus.Name = "CarStatus"
carStatus.LayoutOrder = 0
carStatus.Size = UDim2.new(1, 0, 0, 28)
carStatus.BackgroundTransparency = 1
carStatus.Font = FONT_BOLD
carStatus.TextSize = 13
carStatus.TextXAlignment = Enum.TextXAlignment.Left
carStatus.Text = ""
carStatus.ZIndex = 11
carStatus.Parent = column

local function refreshCarStatus()
	local selected = player:GetAttribute("SelectedCar")
	if selected then
		carStatus.Text = "SAMOCHÓD: " .. string.upper(selected)
		carStatus.TextColor3 = COLOR_GREEN
	else
		carStatus.Text = "NIE WYBRANO SAMOCHODU"
		carStatus.TextColor3 = COLOR_RED
	end
end
refreshCarStatus()
player:GetAttributeChangedSignal("SelectedCar"):Connect(refreshCarStatus)

local function makeMenuButton(order, height, textSize, text, isDim, isPrimary)
	local btn = Instance.new("TextButton")
	btn.LayoutOrder = order
	btn.Size = UDim2.new(1, 0, 0, height)
	btn.BackgroundColor3 = isPrimary and COLOR_ACCENT or COLOR_PANEL
	btn.BackgroundTransparency = isPrimary and 0 or 1
	btn.AutoButtonColor = false
	btn.TextColor3 = isPrimary and Color3.fromRGB(15, 15, 15) or (isDim and COLOR_DIM or COLOR_TEXT)
	btn.Font = FONT_BOLD
	btn.TextSize = textSize
	btn.TextXAlignment = Enum.TextXAlignment.Left
	btn.Text = text
	btn.ZIndex = 11
	btn.Parent = column

	local pad = Instance.new("UIPadding")
	pad.PaddingLeft = UDim.new(0, 18)
	pad.Parent = btn

	if not isPrimary then
		local bar = Instance.new("Frame")
		bar.Name = "AccentBar"
		bar.Size = UDim2.new(0, 4, 1, 0)
		bar.BackgroundColor3 = COLOR_ACCENT
		bar.BackgroundTransparency = 1
		bar.ZIndex = 12
		bar.Parent = btn

		btn.MouseEnter:Connect(function()
			btn.BackgroundColor3 = COLOR_PANEL2
			btn.BackgroundTransparency = isDim and 0.4 or 0
			bar.BackgroundTransparency = isDim and 0.4 or 0
		end)
		btn.MouseLeave:Connect(function()
			btn.BackgroundColor3 = COLOR_PANEL
			btn.BackgroundTransparency = 1
			bar.BackgroundTransparency = 1
		end)
	end
	return btn
end

local playBtn = makeMenuButton(1, 62, 24, "GRAJ", false, true)
local selectCarBtn = makeMenuButton(2, 48, 17, "WYBIERZ SAMOCHÓD", false)
local settingsBtn = makeMenuButton(3, 48, 17, "USTAWIENIA", false)
local sessionBtn = makeMenuButton(4, 48, 17, "PRYWATNY SERWER", false)

-- Placeholdery na przyszłość
local placeholderDefs = {
	{ name = "LIGI" },
	{ name = "SERWERY" },
	{ name = "DOŁĄCZ DO WYŚCIGU" },
	{ name = "EVENT" },
}
for i, def in ipairs(placeholderDefs) do
	local btn = makeMenuButton(10 + i, 38, 14, def.name .. "  ·  WKRÓTCE", true)
	btn.MouseButton1Click:Connect(function()
		showToast(def.name .. " - ta sekcja będzie dostępna wkrótce")
	end)
end

-- =====================================================================
-- // PANEL SESJI (prawa strona menu)
-- =====================================================================
local infoPanel = Instance.new("Frame")
infoPanel.Name = "SessionPanel"
infoPanel.AnchorPoint = Vector2.new(1, 0.5)
infoPanel.Position = UDim2.new(1, -90, 0.58, 0)
infoPanel.Size = UDim2.new(0, 320, 0, 0)
infoPanel.AutomaticSize = Enum.AutomaticSize.Y
infoPanel.BackgroundColor3 = COLOR_PANEL
infoPanel.BackgroundTransparency = 0.25
infoPanel.ZIndex = 11
infoPanel.Parent = menu
addStroke(infoPanel, COLOR_LINE, 1, 0)

local infoBar = Instance.new("Frame")
infoBar.Size = UDim2.new(1, 0, 0, 3)
infoBar.BackgroundColor3 = COLOR_ACCENT
infoBar.ZIndex = 12
infoBar.Parent = infoPanel

local infoPad = Instance.new("UIPadding")
infoPad.PaddingTop = UDim.new(0, 16)
infoPad.PaddingBottom = UDim.new(0, 8)
infoPad.PaddingLeft = UDim.new(0, 16)
infoPad.PaddingRight = UDim.new(0, 16)
infoPad.Parent = infoPanel

local infoLayout = Instance.new("UIListLayout")
infoLayout.Padding = UDim.new(0, 0)
infoLayout.SortOrder = Enum.SortOrder.LayoutOrder
infoLayout.Parent = infoPanel

local infoTitle = Instance.new("TextLabel")
infoTitle.LayoutOrder = 0
infoTitle.Size = UDim2.new(1, 0, 0, 26)
infoTitle.BackgroundTransparency = 1
infoTitle.TextColor3 = COLOR_ACCENT
infoTitle.Font = FONT_BLACK
infoTitle.TextSize = 15
infoTitle.TextXAlignment = Enum.TextXAlignment.Left
infoTitle.Text = "SESJA"
infoTitle.ZIndex = 12
infoTitle.Parent = infoPanel

local function makeInfoRow(order, labelText)
	local row = Instance.new("Frame")
	row.LayoutOrder = order
	row.Size = UDim2.new(1, 0, 0, 46)
	row.BackgroundTransparency = 1
	row.ZIndex = 12
	row.Parent = infoPanel

	local divider = Instance.new("Frame")
	divider.Position = UDim2.new(0, 0, 1, -1)
	divider.Size = UDim2.new(1, 0, 0, 1)
	divider.BackgroundColor3 = COLOR_LINE
	divider.BackgroundTransparency = 0.4
	divider.ZIndex = 12
	divider.Parent = row

	local l = Instance.new("TextLabel")
	l.Size = UDim2.new(0.5, 0, 1, 0)
	l.BackgroundTransparency = 1
	l.TextColor3 = COLOR_DIM
	l.Font = FONT_BOLD
	l.TextSize = 12
	l.TextXAlignment = Enum.TextXAlignment.Left
	l.Text = labelText
	l.ZIndex = 13
	l.Parent = row

	local v = Instance.new("TextLabel")
	v.Position = UDim2.new(0.5, 0, 0, 0)
	v.Size = UDim2.new(0.5, 0, 1, 0)
	v.BackgroundTransparency = 1
	v.TextColor3 = COLOR_TEXT
	v.Font = FONT_BOLD
	v.TextSize = 15
	v.TextXAlignment = Enum.TextXAlignment.Right
	v.TextTruncate = Enum.TextTruncate.AtEnd
	v.Text = "—"
	v.ZIndex = 13
	v.Parent = row

	return v
end

local infoTrackValue = makeInfoRow(1, "TOR")
local infoTimerValue = makeInfoRow(2, "DO ZMIANY TORU")
infoTimerValue.TextColor3 = COLOR_ACCENT
local infoCarValue = makeInfoRow(3, "SAMOCHÓD")
local infoPlayersValue = makeInfoRow(4, "GRACZE")

infoTrackValue.Text = string.upper(CurrentTrack.Value)
infoTimerValue.Text = formatTime(TrackTimeLeft.Value)

local function refreshInfoCar()
	local selected = player:GetAttribute("SelectedCar")
	if selected then
		infoCarValue.Text = string.upper(selected)
		infoCarValue.TextColor3 = COLOR_GREEN
	else
		infoCarValue.Text = "BRAK"
		infoCarValue.TextColor3 = COLOR_RED
	end
end
refreshInfoCar()
player:GetAttributeChangedSignal("SelectedCar"):Connect(refreshInfoCar)

-- =====================================================================
-- // PANEL WYBORU SAMOCHODU
-- =====================================================================
local carPanel = Instance.new("Frame")
carPanel.Name = "CarPanel"
carPanel.AnchorPoint = Vector2.new(0.5, 0.5)
carPanel.Position = UDim2.new(0.5, 0, 0.5, 0)
carPanel.Size = UDim2.new(0, 440, 0, 0)
carPanel.AutomaticSize = Enum.AutomaticSize.Y
carPanel.BackgroundColor3 = COLOR_PANEL
carPanel.BackgroundTransparency = 0.05
carPanel.Visible = false
carPanel.ZIndex = 20
carPanel.Parent = gui
addStroke(carPanel, COLOR_LINE, 1, 0)

local carPanelBar = Instance.new("Frame")
carPanelBar.Size = UDim2.new(1, 0, 0, 3)
carPanelBar.BackgroundColor3 = COLOR_ACCENT
carPanelBar.ZIndex = 21
carPanelBar.Parent = carPanel

local carPanelPad = Instance.new("UIPadding")
carPanelPad.PaddingTop = UDim.new(0, 18)
carPanelPad.PaddingBottom = UDim.new(0, 14)
carPanelPad.PaddingLeft = UDim.new(0, 14)
carPanelPad.PaddingRight = UDim.new(0, 14)
carPanelPad.Parent = carPanel

local carPanelLayout = Instance.new("UIListLayout")
carPanelLayout.Padding = UDim.new(0, 8)
carPanelLayout.SortOrder = Enum.SortOrder.LayoutOrder
carPanelLayout.Parent = carPanel

local carPanelTitle = Instance.new("TextLabel")
carPanelTitle.LayoutOrder = 0
carPanelTitle.Size = UDim2.new(1, 0, 0, 30)
carPanelTitle.BackgroundTransparency = 1
carPanelTitle.TextColor3 = COLOR_ACCENT
carPanelTitle.Font = FONT_BLACK
carPanelTitle.TextSize = 18
carPanelTitle.TextXAlignment = Enum.TextXAlignment.Left
carPanelTitle.Text = "WYBIERZ SAMOCHÓD"
carPanelTitle.Parent = carPanel

local carButtons = {}

local function refreshCarButtons()
	local selected = player:GetAttribute("SelectedCar")
	for name, btn in pairs(carButtons) do
		local nameLabel = btn:FindFirstChild("NameLabel")
		if name == selected then
			btn.BackgroundColor3 = COLOR_ACCENT
			btn.BackgroundTransparency = 0
			if nameLabel then nameLabel.TextColor3 = Color3.fromRGB(15, 15, 15) end
		else
			btn.BackgroundColor3 = COLOR_PANEL2
			btn.BackgroundTransparency = 0
			if nameLabel then nameLabel.TextColor3 = COLOR_TEXT end
		end
	end
end
player:GetAttributeChangedSignal("SelectedCar"):Connect(refreshCarButtons)

local function makeCarButton(carName)
	local brand = brandFor(carName)

	local btn = Instance.new("TextButton")
	btn.Name = carName
	btn.LayoutOrder = 2
	btn.Size = UDim2.new(1, 0, 0, 48)
	btn.BackgroundColor3 = COLOR_PANEL2
	btn.Text = ""
	btn.AutoButtonColor = false
	btn.ZIndex = 21
	btn.Parent = carPanel
	addStroke(btn, COLOR_LINE, 1, 0)

	local badge = Instance.new("Frame")
	badge.Size = UDim2.new(0, 30, 0, 30)
	badge.Position = UDim2.new(0, 10, 0.5, -15)
	badge.BackgroundColor3 = brand.color
	badge.ZIndex = 22
	badge.Parent = btn
	addCorner(badge, 4)

	local badgeText = Instance.new("TextLabel")
	badgeText.Size = UDim2.new(1, 0, 1, 0)
	badgeText.BackgroundTransparency = 1
	badgeText.TextColor3 = Color3.fromRGB(255, 255, 255)
	badgeText.Font = FONT_BLACK
	badgeText.TextSize = 18
	badgeText.Text = brand.letter
	badgeText.ZIndex = 23
	badgeText.Parent = badge

	local nameLabel = Instance.new("TextLabel")
	nameLabel.Name = "NameLabel"
	nameLabel.Position = UDim2.new(0, 54, 0, 0)
	nameLabel.Size = UDim2.new(1, -60, 1, 0)
	nameLabel.BackgroundTransparency = 1
	nameLabel.TextColor3 = COLOR_TEXT
	nameLabel.Font = FONT_BOLD
	nameLabel.TextSize = 16
	nameLabel.TextXAlignment = Enum.TextXAlignment.Left
	nameLabel.TextTruncate = Enum.TextTruncate.AtEnd
	nameLabel.Text = carName
	nameLabel.ZIndex = 22
	nameLabel.Parent = btn

	btn.MouseEnter:Connect(function()
		if player:GetAttribute("SelectedCar") ~= carName then
			btn.BackgroundColor3 = COLOR_PANEL
		end
	end)
	btn.MouseLeave:Connect(function()
		if player:GetAttribute("SelectedCar") ~= carName then
			btn.BackgroundColor3 = COLOR_PANEL2
		end
	end)
	btn.MouseButton1Click:Connect(function()
		if RequestCar then
			RequestCar:FireServer(carName)
		end
		showToast("Wybrano: " .. carName)
	end)

	carButtons[carName] = btn
end

for _, v in CarList:GetChildren() do
	makeCarButton(v.Name)
end
CarList.ChildAdded:Connect(function(v)
	makeCarButton(v.Name)
end)
refreshCarButtons()

local carPanelClose = Instance.new("TextButton")
carPanelClose.LayoutOrder = 3
carPanelClose.Size = UDim2.new(1, 0, 0, 40)
carPanelClose.BackgroundColor3 = COLOR_PANEL2
carPanelClose.TextColor3 = COLOR_DIM
carPanelClose.Font = FONT_BOLD
carPanelClose.TextSize = 15
carPanelClose.Text = "ZAMKNIJ"
carPanelClose.AutoButtonColor = false
carPanelClose.ZIndex = 21
carPanelClose.Parent = carPanel
addStroke(carPanelClose, COLOR_LINE, 1, 0)

-- =====================================================================
-- // PANEL USTAWIEŃ
-- =====================================================================
local settingsPanel = Instance.new("Frame")
settingsPanel.Name = "SettingsPanel"
settingsPanel.AnchorPoint = Vector2.new(0.5, 0.5)
settingsPanel.Position = UDim2.new(0.5, 0, 0.5, 0)
settingsPanel.Size = UDim2.new(0, 440, 0, 0)
settingsPanel.AutomaticSize = Enum.AutomaticSize.Y
settingsPanel.BackgroundColor3 = COLOR_PANEL
settingsPanel.BackgroundTransparency = 0.05
settingsPanel.Visible = false
settingsPanel.ZIndex = 20
settingsPanel.Parent = gui
addStroke(settingsPanel, COLOR_LINE, 1, 0)

local settingsBar = Instance.new("Frame")
settingsBar.Size = UDim2.new(1, 0, 0, 3)
settingsBar.BackgroundColor3 = COLOR_ACCENT
settingsBar.ZIndex = 21
settingsBar.Parent = settingsPanel

local settingsPad = Instance.new("UIPadding")
settingsPad.PaddingTop = UDim.new(0, 18)
settingsPad.PaddingBottom = UDim.new(0, 14)
settingsPad.PaddingLeft = UDim.new(0, 14)
settingsPad.PaddingRight = UDim.new(0, 14)
settingsPad.Parent = settingsPanel

local settingsLayout = Instance.new("UIListLayout")
settingsLayout.Padding = UDim.new(0, 8)
settingsLayout.SortOrder = Enum.SortOrder.LayoutOrder
settingsLayout.Parent = settingsPanel

local settingsTitle = Instance.new("TextLabel")
settingsTitle.LayoutOrder = 0
settingsTitle.Size = UDim2.new(1, 0, 0, 30)
settingsTitle.BackgroundTransparency = 1
settingsTitle.TextColor3 = COLOR_ACCENT
settingsTitle.Font = FONT_BLACK
settingsTitle.TextSize = 18
settingsTitle.TextXAlignment = Enum.TextXAlignment.Left
settingsTitle.Text = "USTAWIENIA"
settingsTitle.Parent = settingsPanel

local function makeSettingRow(order, header, body)
	local row = Instance.new("Frame")
	row.LayoutOrder = order
	row.Size = UDim2.new(1, 0, 0, 58)
	row.BackgroundColor3 = COLOR_PANEL2
	row.ZIndex = 21
	row.Parent = settingsPanel
	addStroke(row, COLOR_LINE, 1, 0)

	local h = Instance.new("TextLabel")
	h.Position = UDim2.new(0, 12, 0, 8)
	h.Size = UDim2.new(1, -24, 0, 22)
	h.BackgroundTransparency = 1
	h.TextColor3 = COLOR_TEXT
	h.Font = FONT_BOLD
	h.TextSize = 14
	h.TextXAlignment = Enum.TextXAlignment.Left
	h.Text = header
	h.ZIndex = 22
	h.Parent = row

	local b = Instance.new("TextLabel")
	b.Position = UDim2.new(0, 12, 0, 30)
	b.Size = UDim2.new(1, -24, 0, 24)
	b.BackgroundTransparency = 1
	b.TextColor3 = COLOR_DIM
	b.Font = FONT_MAIN
	b.TextSize = 13
	b.TextXAlignment = Enum.TextXAlignment.Left
	b.TextWrapped = true
	b.Text = body
	b.ZIndex = 22
	b.Parent = row
end

makeSettingRow(1, "KAMERY", "Naciśnij C, aby przełączyć tryb kamery")
makeSettingRow(2, "STEROWANIE", "W aucie: panel A-Chassis (sterowanie, światła, dźwięk)")
makeSettingRow(3, "WIĘCEJ OPCJI", "Wkrótce")

local settingsClose = Instance.new("TextButton")
settingsClose.LayoutOrder = 4
settingsClose.Size = UDim2.new(1, 0, 0, 40)
settingsClose.BackgroundColor3 = COLOR_PANEL2
settingsClose.TextColor3 = COLOR_DIM
settingsClose.Font = FONT_BOLD
settingsClose.TextSize = 15
settingsClose.Text = "ZAMKNIJ"
settingsClose.AutoButtonColor = false
settingsClose.ZIndex = 21
settingsClose.Parent = settingsPanel
addStroke(settingsClose, COLOR_LINE, 1, 0)

-- =====================================================================
-- // PANEL PRYWATNEJ SESJI (host, start/stop wyścigu)
-- =====================================================================
local sessionPanel = Instance.new("Frame")
sessionPanel.Name = "SessionPanel"
sessionPanel.AnchorPoint = Vector2.new(0.5, 0.5)
sessionPanel.Position = UDim2.new(0.5, 0, 0.5, 0)
sessionPanel.Size = UDim2.new(0, 440, 0, 0)
sessionPanel.AutomaticSize = Enum.AutomaticSize.Y
sessionPanel.BackgroundColor3 = COLOR_PANEL
sessionPanel.BackgroundTransparency = 0.05
sessionPanel.Visible = false
sessionPanel.ZIndex = 20
sessionPanel.Parent = gui
addStroke(sessionPanel, COLOR_LINE, 1, 0)

local sessionBar = Instance.new("Frame")
sessionBar.Size = UDim2.new(1, 0, 0, 3)
sessionBar.BackgroundColor3 = COLOR_ACCENT
sessionBar.ZIndex = 21
sessionBar.Parent = sessionPanel

local sessionPad = Instance.new("UIPadding")
sessionPad.PaddingTop = UDim.new(0, 18)
sessionPad.PaddingBottom = UDim.new(0, 14)
sessionPad.PaddingLeft = UDim.new(0, 14)
sessionPad.PaddingRight = UDim.new(0, 14)
sessionPad.Parent = sessionPanel

local sessionLayout = Instance.new("UIListLayout")
sessionLayout.Padding = UDim.new(0, 8)
sessionLayout.SortOrder = Enum.SortOrder.LayoutOrder
sessionLayout.Parent = sessionPanel

local sessionTitle = Instance.new("TextLabel")
sessionTitle.LayoutOrder = 0
sessionTitle.Size = UDim2.new(1, 0, 0, 30)
sessionTitle.BackgroundTransparency = 1
sessionTitle.TextColor3 = COLOR_ACCENT
sessionTitle.Font = FONT_BLACK
sessionTitle.TextSize = 18
sessionTitle.TextXAlignment = Enum.TextXAlignment.Left
sessionTitle.Text = "PRYWATNA SESJA"
sessionTitle.Parent = sessionPanel

local function makeSessionStatusRow(order, labelText)
	local row = Instance.new("Frame")
	row.LayoutOrder = order
	row.Size = UDim2.new(1, 0, 0, 44)
	row.BackgroundColor3 = COLOR_PANEL2
	row.ZIndex = 21
	row.Parent = sessionPanel
	addStroke(row, COLOR_LINE, 1, 0)

	local l = Instance.new("TextLabel")
	l.Position = UDim2.new(0, 12, 0, 0)
	l.Size = UDim2.new(0.45, 0, 1, 0)
	l.BackgroundTransparency = 1
	l.TextColor3 = COLOR_DIM
	l.Font = FONT_BOLD
	l.TextSize = 12
	l.TextXAlignment = Enum.TextXAlignment.Left
	l.Text = labelText
	l.ZIndex = 22
	l.Parent = row

	local v = Instance.new("TextLabel")
	v.AnchorPoint = Vector2.new(1, 0)
	v.Position = UDim2.new(1, -12, 0, 0)
	v.Size = UDim2.new(0.55, 0, 1, 0)
	v.BackgroundTransparency = 1
	v.TextColor3 = COLOR_TEXT
	v.Font = FONT_BOLD
	v.TextSize = 14
	v.TextXAlignment = Enum.TextXAlignment.Right
	v.TextTruncate = Enum.TextTruncate.AtEnd
	v.Text = "—"
	v.ZIndex = 22
	v.Parent = row
	return v
end

local sessionStateValue = makeSessionStatusRow(1, "STAN")
local sessionHostValue = makeSessionStatusRow(2, "HOST")

local sessionActions = Instance.new("Frame")
sessionActions.Name = "Actions"
sessionActions.LayoutOrder = 3
sessionActions.Size = UDim2.new(1, 0, 0, 0)
sessionActions.AutomaticSize = Enum.AutomaticSize.Y
sessionActions.BackgroundTransparency = 1
sessionActions.ZIndex = 21
sessionActions.Parent = sessionPanel

local sessionActionsLayout = Instance.new("UIListLayout")
sessionActionsLayout.Padding = UDim.new(0, 6)
sessionActionsLayout.SortOrder = Enum.SortOrder.LayoutOrder
sessionActionsLayout.Parent = sessionActions

local sessionState = (SessionState and SessionState.Value) or "IDLE"
local sessionHostName = (SessionHost and SessionHost.Value) or ""

local STATE_LABELS = {
	IDLE = "BRAK SESJI",
	LOBBY = "LOBBY · SWOBODNA JAZDA",
	COUNTDOWN = "ODLICZANIE",
	RACING = "WYŚCIG W TOKU",
}

local function makeSessionAction(order, text, bgColor, textColor, onClick)
	local btn = Instance.new("TextButton")
	btn.LayoutOrder = order
	btn.Size = UDim2.new(1, 0, 0, 42)
	btn.BackgroundColor3 = bgColor
	btn.TextColor3 = textColor
	btn.Font = FONT_BOLD
	btn.TextSize = 15
	btn.Text = text
	btn.AutoButtonColor = false
	btn.ZIndex = 22
	btn.Parent = sessionActions
	addStroke(btn, COLOR_LINE, 1, 0)
	btn.MouseButton1Click:Connect(onClick)
	return btn
end

local function makeSessionInfo(order, text)
	local info = Instance.new("TextLabel")
	info.LayoutOrder = order
	info.Size = UDim2.new(1, 0, 0, 44)
	info.BackgroundColor3 = COLOR_PANEL2
	info.TextColor3 = COLOR_DIM
	info.Font = FONT_BOLD
	info.TextSize = 13
	info.TextWrapped = true
	info.ZIndex = 22
	info.Parent = sessionActions
	addStroke(info, COLOR_LINE, 1, 0)
	info.Text = text
	return info
end

local function refreshSessionUI()
	sessionStateValue.Text = STATE_LABELS[sessionState] or sessionState
	sessionHostValue.Text = sessionHostName ~= "" and sessionHostName or "—"
	if sessionState == "RACING" then
		sessionStateValue.TextColor3 = COLOR_GREEN
	elseif sessionState == "COUNTDOWN" then
		sessionStateValue.TextColor3 = COLOR_RED
	else
		sessionStateValue.TextColor3 = COLOR_TEXT
	end

	for _, c in sessionActions:GetChildren() do
		if c:IsA("GuiObject") then
			c.Parent = nil
		end
	end

	local isHost = sessionHostName ~= "" and sessionHostName == player.Name

	if sessionState == "IDLE" then
		makeSessionAction(1, "UTWÓRZ SESJĘ (ZOSTAŃ HOSTEM)", COLOR_ACCENT, Color3.fromRGB(15, 15, 15), function()
			if SessionCommand then SessionCommand:FireServer("host") end
		end)
		makeSessionInfo(2, "Jako host możesz rozpocząć wyścig ze wspólnym odliczaniem i zatrzymać go w dowolnym momencie.")
	elseif sessionState == "LOBBY" then
		if isHost then
			makeSessionAction(1, "START WYŚCIGU", COLOR_ACCENT, Color3.fromRGB(15, 15, 15), function()
				if SessionCommand then SessionCommand:FireServer("start") end
				end)
			makeSessionAction(2, "OPUŚĆ SESJĘ", COLOR_PANEL2, COLOR_TEXT, function()
				if SessionCommand then SessionCommand:FireServer("leave") end
				end)
		else
			makeSessionInfo(1, "Sesja hostowana przez: " .. sessionHostName .. ". Wejdź na tor przyciskiem GRAJ i czekaj na start.")
		end
	elseif sessionState == "COUNTDOWN" then
		makeSessionInfo(1, "ODLICZANIE ROZPOCZĘTE — przygotuj się na starcie!")
	elseif sessionState == "RACING" then
		if isHost then
			makeSessionAction(1, "ZAKOŃCZ WYŚCIG", COLOR_RED, Color3.fromRGB(255, 255, 255), function()
				if SessionCommand then SessionCommand:FireServer("stop") end
				end)
		else
			makeSessionInfo(1, "Wyścig w toku. Czas liczony jest od wspólnego startu.")
		end
	end
end

local sessionClose = Instance.new("TextButton")
sessionClose.LayoutOrder = 4
sessionClose.Size = UDim2.new(1, 0, 0, 40)
sessionClose.BackgroundColor3 = COLOR_PANEL2
sessionClose.TextColor3 = COLOR_DIM
sessionClose.Font = FONT_BOLD
sessionClose.TextSize = 15
sessionClose.Text = "ZAMKNIJ"
sessionClose.AutoButtonColor = false
sessionClose.ZIndex = 21
sessionClose.Parent = sessionPanel
addStroke(sessionClose, COLOR_LINE, 1, 0)

sessionClose.MouseButton1Click:Connect(function()
	sessionPanel.Visible = false
end)

-- Nakładka odliczania (duży licznik na środku ekranu)
local countdownOverlay = Instance.new("TextLabel")
countdownOverlay.Name = "Countdown"
countdownOverlay.AnchorPoint = Vector2.new(0.5, 0.5)
countdownOverlay.Position = UDim2.new(0.5, 0, 0.4, 0)
countdownOverlay.Size = UDim2.new(0, 500, 0, 130)
countdownOverlay.BackgroundTransparency = 1
countdownOverlay.TextColor3 = COLOR_ACCENT
countdownOverlay.Font = FONT_BLACK
countdownOverlay.TextSize = 100
countdownOverlay.Text = ""
countdownOverlay.Visible = false
countdownOverlay.ZIndex = 28
countdownOverlay.Parent = gui

local function hideCountdown()
	countdownOverlay.Visible = false
	countdownOverlay.TextColor3 = COLOR_ACCENT
end

if SessionUpdate then
	SessionUpdate.OnClientEvent:Connect(function(newState, extra, hostName)
		sessionState = newState or "IDLE"
		sessionHostName = hostName or ""

		if newState == "COUNTDOWN" and typeof(extra) == "number" then
			countdownOverlay.TextColor3 = COLOR_ACCENT
			countdownOverlay.Text = tostring(extra)
			countdownOverlay.Visible = true
		elseif newState == "RACING" then
			countdownOverlay.TextColor3 = COLOR_GREEN
			countdownOverlay.Text = "START!"
			countdownOverlay.Visible = true
			task.delay(1.5, hideCountdown)
			showToast("WYŚCIG ROZPOCZĘTY")
		else
			hideCountdown()
			if newState == "IDLE" then
				showToast("SESJA ZAKOŃCZONA")
			end
		end
		refreshSessionUI()
	end)
end

refreshSessionUI()

-- =====================================================================
-- // WIEŻA LIVE TIMING (lewa strona)
-- =====================================================================
local timing = Instance.new("Frame")
timing.Name = "LiveTiming"
timing.Position = UDim2.new(0, 12, 0, 12)
timing.Size = UDim2.new(0, 320, 0, 0)
timing.AutomaticSize = Enum.AutomaticSize.Y
timing.BackgroundColor3 = COLOR_PANEL
timing.BackgroundTransparency = 0.2
timing.Visible = false
timing.Parent = gui
addStroke(timing, COLOR_LINE, 1, 0)

local timingBar = Instance.new("Frame")
timingBar.Size = UDim2.new(1, 0, 0, 3)
timingBar.BackgroundColor3 = COLOR_ACCENT
timingBar.ZIndex = 2
timingBar.Parent = timing

local timingLayout = Instance.new("UIListLayout")
timingLayout.Padding = UDim.new(0, 4)
timingLayout.SortOrder = Enum.SortOrder.LayoutOrder
timingLayout.Parent = timing

local timingHeader = Instance.new("Frame")
timingHeader.LayoutOrder = 0
timingHeader.Size = UDim2.new(1, 0, 0, 74)
timingHeader.BackgroundTransparency = 1
timingHeader.Parent = timing

local timingTitleLabel = Instance.new("TextLabel")
timingTitleLabel.Position = UDim2.new(0, 12, 0, 8)
timingTitleLabel.Size = UDim2.new(0.5, 0, 0, 16)
timingTitleLabel.BackgroundTransparency = 1
timingTitleLabel.TextColor3 = COLOR_ACCENT
timingTitleLabel.Font = FONT_BLACK
timingTitleLabel.TextSize = 13
timingTitleLabel.TextXAlignment = Enum.TextXAlignment.Left
timingTitleLabel.Text = "LIVE TIMING"
timingTitleLabel.Parent = timingHeader

local timingTrackLabel = Instance.new("TextLabel")
timingTrackLabel.AnchorPoint = Vector2.new(1, 0)
timingTrackLabel.Position = UDim2.new(1, -12, 0, 8)
timingTrackLabel.Size = UDim2.new(0.5, 0, 0, 16)
timingTrackLabel.BackgroundTransparency = 1
timingTrackLabel.TextColor3 = COLOR_DIM
timingTrackLabel.Font = FONT_BOLD
timingTrackLabel.TextSize = 12
timingTrackLabel.TextXAlignment = Enum.TextXAlignment.Right
timingTrackLabel.TextTruncate = Enum.TextTruncate.AtEnd
timingTrackLabel.Text = "TOR: " .. string.upper(CurrentTrack.Value)
timingTrackLabel.Parent = timingHeader

local timingTimerLabel = Instance.new("TextLabel")
timingTimerLabel.Position = UDim2.new(0, 12, 0, 28)
timingTimerLabel.Size = UDim2.new(0.6, 0, 0, 30)
timingTimerLabel.BackgroundTransparency = 1
timingTimerLabel.TextColor3 = COLOR_ACCENT
timingTimerLabel.Font = FONT_BLACK
timingTimerLabel.TextSize = 28
timingTimerLabel.TextXAlignment = Enum.TextXAlignment.Left
timingTimerLabel.Text = formatTime(TrackTimeLeft.Value)
timingTimerLabel.Parent = timingHeader

local timingTimerSub = Instance.new("TextLabel")
timingTimerSub.Position = UDim2.new(0, 12, 0, 58)
timingTimerSub.Size = UDim2.new(1, -24, 0, 14)
timingTimerSub.BackgroundTransparency = 1
timingTimerSub.TextColor3 = COLOR_DIM
timingTimerSub.Font = FONT_BOLD
timingTimerSub.TextSize = 10
timingTimerSub.TextXAlignment = Enum.TextXAlignment.Left
timingTimerSub.Text = "DO ZMIANY TORU"
timingTimerSub.Parent = timingHeader

CurrentTrack.Changed:Connect(function(value)
	timingTrackLabel.Text = "TOR: " .. string.upper(value)
	menuTrackLabel.Text = "TOR: " .. string.upper(value)
	infoTrackValue.Text = string.upper(value)
	driveTrackValue.Text = string.upper(value)
end)

TrackTimeLeft.Changed:Connect(function(value)
	local text = formatTime(value)
	local color = value <= 60 and COLOR_RED or COLOR_ACCENT
	timingTimerLabel.Text = text
	timingTimerLabel.TextColor3 = color
	infoTimerValue.Text = text
	infoTimerValue.TextColor3 = value <= 60 and COLOR_RED or COLOR_ACCENT
end)

-- Wiersze graczy
local timingRows = Instance.new("Frame")
timingRows.Name = "Rows"
timingRows.LayoutOrder = 1
timingRows.Size = UDim2.new(1, 0, 0, 0)
timingRows.AutomaticSize = Enum.AutomaticSize.Y
timingRows.BackgroundTransparency = 1
timingRows.Parent = timing

local rowsLayout = Instance.new("UIListLayout")
rowsLayout.Padding = UDim.new(0, 2)
rowsLayout.SortOrder = Enum.SortOrder.LayoutOrder
rowsLayout.Parent = timingRows

local timingTimeLabels = {}

local function rebuildTimingRows()
	for _, child in timingRows:GetChildren() do
		if child:IsA("GuiObject") then
			child.Parent = nil
		end
	end
	table.clear(timingTimeLabels)

	local list = Players:GetPlayers()
	table.sort(list, function(a, b)
		local ra = a:GetAttribute("Racing") == true
		local rb = b:GetAttribute("Racing") == true
		if ra ~= rb then
			return ra
		end
		if ra then
			local sa = a:GetAttribute("RaceStart") or 0
			local sb = b:GetAttribute("RaceStart") or 0
			if sa ~= sb then return sa < sb end
		end
		return a.Name < b.Name
	end)

	for i, p in ipairs(list) do
		local racing = p:GetAttribute("Racing") == true
		local carName = p:GetAttribute("SelectedCar")
		local brand = brandFor(carName)

		local row = Instance.new("Frame")
		row.LayoutOrder = i
		row.Size = UDim2.new(1, 0, 0, 34)
		row.BackgroundColor3 = COLOR_PANEL2
		row.BackgroundTransparency = racing and 0.35 or 0.7
		row.Parent = timingRows

		local posLabel = Instance.new("TextLabel")
		posLabel.Position = UDim2.new(0, 8, 0, 0)
		posLabel.Size = UDim2.new(0, 20, 1, 0)
		posLabel.BackgroundTransparency = 1
		posLabel.TextColor3 = racing and COLOR_ACCENT or COLOR_DIM
		posLabel.Font = FONT_BLACK
		posLabel.TextSize = 15
		posLabel.Text = tostring(i)
		posLabel.Parent = row

		local badge = Instance.new("Frame")
		badge.Position = UDim2.new(0, 34, 0.5, -11)
		badge.Size = UDim2.new(0, 22, 0, 22)
		badge.BackgroundColor3 = brand.color
		badge.Parent = row
		addCorner(badge, 4)

		local badgeText = Instance.new("TextLabel")
		badgeText.Size = UDim2.new(1, 0, 1, 0)
		badgeText.BackgroundTransparency = 1
		badgeText.TextColor3 = Color3.fromRGB(255, 255, 255)
		badgeText.Font = FONT_BLACK
		badgeText.TextSize = 13
		badgeText.Text = carName and brand.letter or "?"
		badgeText.Parent = badge

		local nameLabel = Instance.new("TextLabel")
		nameLabel.Position = UDim2.new(0, 64, 0, 0)
		nameLabel.Size = UDim2.new(1, -150, 1, 0)
		nameLabel.BackgroundTransparency = 1
		nameLabel.TextColor3 = racing and COLOR_TEXT or COLOR_DIM
		nameLabel.Font = FONT_BOLD
		nameLabel.TextSize = 14
		nameLabel.TextXAlignment = Enum.TextXAlignment.Left
		nameLabel.TextTruncate = Enum.TextTruncate.AtEnd
		nameLabel.Text = p.DisplayName
		nameLabel.Parent = row

		local timeLabel = Instance.new("TextLabel")
		timeLabel.AnchorPoint = Vector2.new(1, 0)
		timeLabel.Position = UDim2.new(1, -8, 0, 0)
		timeLabel.Size = UDim2.new(0, 76, 1, 0)
		timeLabel.BackgroundTransparency = 1
		timeLabel.TextColor3 = COLOR_DIM
		timeLabel.Font = FONT_BOLD
		timeLabel.TextSize = 13
		timeLabel.TextXAlignment = Enum.TextXAlignment.Right
		timeLabel.Text = racing and "—" or "W MENU"
		timeLabel.Parent = row

		timingTimeLabels[p] = timeLabel
	end
end

local function hookTimingPlayer(p)
	p:GetAttributeChangedSignal("Racing"):Connect(rebuildTimingRows)
	p:GetAttributeChangedSignal("SelectedCar"):Connect(rebuildTimingRows)
	p:GetAttributeChangedSignal("RaceStart"):Connect(rebuildTimingRows)
end

for _, p in Players:GetPlayers() do
	hookTimingPlayer(p)
end
Players.PlayerAdded:Connect(function(p)
	hookTimingPlayer(p)
	rebuildTimingRows()
end)
Players.PlayerRemoving:Connect(rebuildTimingRows)
rebuildTimingRows()

-- =====================================================================
-- // HUD PODCZAS JAZDY (prawa strona, telemetria)
-- =====================================================================
local driveHud = Instance.new("Frame")
driveHud.Name = "DriveHUD"
driveHud.AnchorPoint = Vector2.new(1, 0.5)
driveHud.Position = UDim2.new(1, -12, 0.5, 0)
driveHud.Size = UDim2.new(0, 240, 0, 190)
driveHud.BackgroundColor3 = COLOR_PANEL
driveHud.BackgroundTransparency = 0.2
driveHud.Visible = false
driveHud.Parent = gui
addStroke(driveHud, COLOR_LINE, 1, 0)

local driveHudBar = Instance.new("Frame")
driveHudBar.Size = UDim2.new(1, 0, 0, 3)
driveHudBar.BackgroundColor3 = COLOR_ACCENT
driveHudBar.Parent = driveHud

local speedValue = Instance.new("TextLabel")
speedValue.Position = UDim2.new(0, 0, 0, 22)
speedValue.Size = UDim2.new(1, 0, 0, 54)
speedValue.BackgroundTransparency = 1
speedValue.TextColor3 = COLOR_TEXT
speedValue.Font = FONT_BLACK
speedValue.TextSize = 46
speedValue.Text = "0"
speedValue.Parent = driveHud

local speedUnit = Instance.new("TextLabel")
speedUnit.Position = UDim2.new(0, 0, 0, 76)
speedUnit.Size = UDim2.new(1, 0, 0, 18)
speedUnit.BackgroundTransparency = 1
speedUnit.TextColor3 = COLOR_DIM
speedUnit.Font = FONT_BOLD
speedUnit.TextSize = 12
speedUnit.Text = "KM/H"
speedUnit.Parent = driveHud

local driveDivider = Instance.new("Frame")
driveDivider.Position = UDim2.new(0, 14, 0, 104)
driveDivider.Size = UDim2.new(1, -28, 0, 1)
driveDivider.BackgroundColor3 = COLOR_LINE
driveDivider.Parent = driveHud

local driveTimeLabel = Instance.new("TextLabel")
driveTimeLabel.Position = UDim2.new(0, 14, 0, 114)
driveTimeLabel.Size = UDim2.new(0.4, 0, 0, 22)
driveTimeLabel.BackgroundTransparency = 1
driveTimeLabel.TextColor3 = COLOR_DIM
driveTimeLabel.Font = FONT_BOLD
driveTimeLabel.TextSize = 12
driveTimeLabel.TextXAlignment = Enum.TextXAlignment.Left
driveTimeLabel.Text = "CZAS"
driveTimeLabel.Parent = driveHud

local driveTimeValue = Instance.new("TextLabel")
driveTimeValue.AnchorPoint = Vector2.new(1, 0)
driveTimeValue.Position = UDim2.new(1, -14, 0, 112)
driveTimeValue.Size = UDim2.new(0.5, 0, 0, 24)
driveTimeValue.BackgroundTransparency = 1
driveTimeValue.TextColor3 = COLOR_ACCENT
driveTimeValue.Font = FONT_BLACK
driveTimeValue.TextSize = 18
driveTimeValue.TextXAlignment = Enum.TextXAlignment.Right
driveTimeValue.Text = "0:00"
driveTimeValue.Parent = driveHud

local driveTrackLabel = Instance.new("TextLabel")
driveTrackLabel.Position = UDim2.new(0, 14, 0, 142)
driveTrackLabel.Size = UDim2.new(0.4, 0, 0, 22)
driveTrackLabel.BackgroundTransparency = 1
driveTrackLabel.TextColor3 = COLOR_DIM
driveTrackLabel.Font = FONT_BOLD
driveTrackLabel.TextSize = 12
driveTrackLabel.TextXAlignment = Enum.TextXAlignment.Left
driveTrackLabel.Text = "TOR"
driveTrackLabel.Parent = driveHud

local driveTrackValue = Instance.new("TextLabel")
driveTrackValue.AnchorPoint = Vector2.new(1, 0)
driveTrackValue.Position = UDim2.new(1, -14, 0, 142)
driveTrackValue.Size = UDim2.new(0.5, 0, 0, 22)
driveTrackValue.BackgroundTransparency = 1
driveTrackValue.TextColor3 = COLOR_TEXT
driveTrackValue.Font = FONT_BOLD
driveTrackValue.TextSize = 14
driveTrackValue.TextXAlignment = Enum.TextXAlignment.Right
driveTrackValue.TextTruncate = Enum.TextTruncate.AtEnd
driveTrackValue.Text = string.upper(CurrentTrack.Value)
driveTrackValue.Parent = driveHud

RunService.RenderStepped:Connect(function()
	-- sprzątanie: fotel zniszczony (np. zmiana auta)
	if currentSeat and currentSeat.Parent == nil then
		currentSeat = nil
		driveHud.Visible = false
	end
	-- awaryjne wykrycie fotela, gdyby zdarzenie Seated nie zadziałało
	if not currentSeat then
		local character = player.Character
		local humanoid = character and character:FindFirstChildOfClass("Humanoid")
		if humanoid and humanoid.SeatPart and humanoid.SeatPart:IsA("VehicleSeat") then
			currentSeat = humanoid.SeatPart
			if not menu.Visible then
				driveHud.Visible = true
			end
		end
	end
	if currentSeat and driveHud.Visible then
		local vel = currentSeat.AssemblyLinearVelocity.Magnitude
		speedValue.Text = tostring(math.floor(vel * 1.008))
	end
end)

-- =====================================================================
-- // PĘTLA AKTUALIZACJI CZASÓW (live timing + HUD + panel sesji)
-- =====================================================================
task.spawn(function()
	while true do
		task.wait(0.25)
		local now = os.time()

		for p, label in pairs(timingTimeLabels) do
			if label.Parent then
				if p:GetAttribute("Racing") == true then
					local start = p:GetAttribute("RaceStart")
					if start then
						label.Text = formatTime(now - start)
						label.TextColor3 = COLOR_TEXT
					else
						label.Text = "W WYŚCIGU"
						label.TextColor3 = COLOR_DIM
					end
				else
					label.Text = "W MENU"
					label.TextColor3 = COLOR_DIM
				end
			end
		end

		if menu.Visible and infoPlayersValue then
			local total = #Players:GetPlayers()
			local racing = 0
			for _, p in Players:GetPlayers() do
				if p:GetAttribute("Racing") == true then racing += 1 end
			end
			infoPlayersValue.Text = tostring(total) .. " · " .. tostring(racing) .. " W WYŚCIGU"
		end

		if driveHud.Visible then
			local start = player:GetAttribute("RaceStart")
			if start then
				driveTimeValue.Text = formatTime(now - start)
			elseif raceStartTime then
				driveTimeValue.Text = formatTime(os.clock() - raceStartTime)
			end
		end
	end
end)

-- =====================================================================
-- // PRZYCISK MENU + PRZEŁĄCZANIE EKRANÓW
-- =====================================================================
local menuBtn = Instance.new("TextButton")
menuBtn.Name = "MenuButton"
menuBtn.AnchorPoint = Vector2.new(1, 1)
menuBtn.Position = UDim2.new(1, -12, 1, -12)
menuBtn.Size = UDim2.new(0, 140, 0, 44)
menuBtn.BackgroundColor3 = COLOR_PANEL
menuBtn.TextColor3 = COLOR_ACCENT
menuBtn.Font = FONT_BLACK
menuBtn.TextSize = 16
menuBtn.Text = "MENU"
menuBtn.AutoButtonColor = false
menuBtn.Visible = false
menuBtn.Parent = gui
addStroke(menuBtn, COLOR_LINE, 1, 0)

local function showMenu()
	menu.Visible = true
	timing.Visible = false
	driveHud.Visible = false
	menuBtn.Visible = false
end

local function hideMenu()
	menu.Visible = false
	carPanel.Visible = false
	settingsPanel.Visible = false
	sessionPanel.Visible = false
	timing.Visible = true
	menuBtn.Visible = true
	driveHud.Visible = currentSeat ~= nil
end

menuBtn.MouseButton1Click:Connect(showMenu)

playBtn.MouseButton1Click:Connect(function()
	if not player:GetAttribute("SelectedCar") then
		showToast("Najpierw wybierz samochód!")
		carPanel.Visible = true
		return
	end
	raceStartTime = os.clock()
	if EnterRace then
		EnterRace:FireServer()
	end
	hideMenu()
end)

selectCarBtn.MouseButton1Click:Connect(function()
	settingsPanel.Visible = false
	carPanel.Visible = not carPanel.Visible
end)

sessionBtn.MouseButton1Click:Connect(function()
	carPanel.Visible = false
	settingsPanel.Visible = false
	refreshSessionUI()
	sessionPanel.Visible = not sessionPanel.Visible
end)

carPanelClose.MouseButton1Click:Connect(function()
	carPanel.Visible = false
end)

settingsBtn.MouseButton1Click:Connect(function()
	carPanel.Visible = false
	settingsPanel.Visible = not settingsPanel.Visible
end)

settingsClose.MouseButton1Click:Connect(function()
	settingsPanel.Visible = false
end)

-- =====================================================================
-- // BANER ZMIANY TORU
-- =====================================================================
local banner = Instance.new("Frame")
banner.Name = "Banner"
banner.AnchorPoint = Vector2.new(0.5, 0.5)
banner.Position = UDim2.new(0.5, 0, 0.25, 0)
banner.Size = UDim2.new(0, 520, 0, 60)
banner.BackgroundColor3 = COLOR_PANEL
banner.BackgroundTransparency = 0.08
banner.Visible = false
banner.ZIndex = 25
banner.Parent = gui
addStroke(banner, COLOR_LINE, 1, 0)

local bannerBar = Instance.new("Frame")
bannerBar.Size = UDim2.new(0, 4, 1, 0)
bannerBar.BackgroundColor3 = COLOR_ACCENT
bannerBar.ZIndex = 26
bannerBar.Parent = banner

local bannerText = Instance.new("TextLabel")
bannerText.Position = UDim2.new(0, 20, 0, 0)
bannerText.Size = UDim2.new(1, -28, 1, 0)
bannerText.BackgroundTransparency = 1
bannerText.TextColor3 = COLOR_TEXT
bannerText.Font = FONT_BOLD
bannerText.TextSize = 22
bannerText.TextXAlignment = Enum.TextXAlignment.Left
bannerText.TextTruncate = Enum.TextTruncate.AtEnd
bannerText.Text = ""
bannerText.ZIndex = 26
bannerText.Parent = banner

local bannerToken = 0
if TrackUpdate then
	TrackUpdate.OnClientEvent:Connect(function(trackName, remaining)
		bannerToken += 1
		local myToken = bannerToken
		if remaining and remaining <= 60 then
			bannerText.Text = "OSTATNIA MINUTA! KOLEJNY TOR: " .. string.upper(trackName)
		else
			bannerText.Text = "TOR: " .. string.upper(trackName)
		end
		banner.Visible = true
		task.delay(5, function()
			if bannerToken == myToken then
				banner.Visible = false
			end
		end)
	end)
end

-- =====================================================================
-- // PODPOWIEDŹ STEROWANIA (lewy dolny róg)
-- =====================================================================
local hint = Instance.new("TextLabel")
hint.Name = "Hint"
hint.AnchorPoint = Vector2.new(0, 1)
hint.Position = UDim2.new(0, 12, 1, -12)
hint.Size = UDim2.new(0, 460, 0, 40)
hint.BackgroundTransparency = 1
hint.TextColor3 = COLOR_DIM
hint.Font = FONT_MAIN
hint.TextSize = 12
hint.TextWrapped = true
hint.TextXAlignment = Enum.TextXAlignment.Left
hint.Text = "C - kamery | Po wejściu do auta: sterowanie, światła i dźwięk konfigurujesz w panelu A-Chassis"
hint.Parent = gui

-- =====================================================================
-- // WYKRYWANIE JAZDY (zdarzenie Seated + awaryjne w RenderStepped)
-- =====================================================================
local function hookCharacter(character)
	local humanoid = character:FindFirstChildOfClass("Humanoid")
		or character:WaitForChild("Humanoid", 5)
	if not humanoid then return end

	humanoid.Seated:Connect(function(active, seatPart)
		if active and seatPart and seatPart:IsA("VehicleSeat") then
			currentSeat = seatPart
			if not menu.Visible then
				driveHud.Visible = true
			end
		else
			currentSeat = nil
			driveHud.Visible = false
		end
	end)
end

player.CharacterAdded:Connect(hookCharacter)
if player.Character then
	hookCharacter(player.Character)
end
