local Players = game:GetService("Players")
local ServerStorage = game:GetService("ServerStorage")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local CollectionService = game:GetService("CollectionService")

local GT3 = ReplicatedStorage:WaitForChild("GT3")
local CurrentTrack = GT3:WaitForChild("CurrentTrack")
local TrackTimeLeft = GT3:WaitForChild("TrackTimeLeft")
local TrackUpdate = GT3:WaitForChild("TrackUpdate")

local Tracks = ServerStorage:WaitForChild("Tracks")

local ROTATION_SECONDS = 30 * 60 -- 30 minutes per track

local TRACK_ORDER = {
	"Monza2024",
	"Imola",
	"Silverstone",
	"Barcelona",
	"Hungaroring",
	"RedBullRing",
	"COTA",
	"Shanghai",
	"Nurburgring",
	"Suzuka",
	"RoadAmerica",
	"Bahrain",
	"Hockenheimring",
}

local trackIndex = 1
local currentTrackModel = nil

local function getAnchor(trackModel)
	if not trackModel then return nil end
	local pos = trackModel:GetAttribute("SpawnPos")
	if pos then
		return pos
	end
	for _, d in trackModel:GetDescendants() do
		if d:IsA("SpawnLocation") then
			return d.Position + Vector3.new(0, 5, 0)
		end
	end
	return nil
end

local function teleportToAnchor(character, anchor, player)
	if not character or not anchor then return end
	local hrp = character:FindFirstChild("HumanoidRootPart")
		or character:WaitForChild("HumanoidRootPart", 5)
	if hrp then
		-- Slot startowy gracza (siatka 4 kolumny), żeby auta nie nachodziły na siebie
		local slot = (player and player:GetAttribute("SpawnSlot")) or 1
		local col = (slot - 1) % 4
		local row = math.floor((slot - 1) / 4)
		local offset = Vector3.new(col * 18, 0, row * 34)
		character:PivotTo(CFrame.new(anchor + offset))
	end
end

local function respawnAllOnTrack()
	local anchor = getAnchor(currentTrackModel)
	if not anchor then return end
	for _, player in Players:GetPlayers() do
		-- Only players who entered the race (via the menu) are teleported back
		if player:GetAttribute("Racing") == true and player.Character then
			teleportToAnchor(player.Character, anchor, player)
		end
	end
end

local function hookPlayer(player)
	player.CharacterAdded:Connect(function(character)
		-- New players stay off-track with the pre-race menu until they press GRAJ.
		-- Players already in the race respawn straight back on the track.
		task.wait(0.5)
		if player:GetAttribute("Racing") ~= true then return end
		local anchor = getAnchor(currentTrackModel)
		if anchor then
			teleportToAnchor(character, anchor, player)
		end
	end)
end

Players.PlayerAdded:Connect(hookPlayer)
for _, player in Players:GetPlayers() do
	hookPlayer(player)
end

local function unloadTrack()
	if currentTrackModel then
		currentTrackModel.Parent = nil
		currentTrackModel = nil
	end
end

local function loadTrack()
	unloadTrack()
	local template = Tracks:FindFirstChild(TRACK_ORDER[trackIndex])
	if not template then
		warn("[TrackManager] Missing track template: " .. tostring(TRACK_ORDER[trackIndex]))
		return
	end
	local clone = template:Clone()
	clone.Name = "CurrentTrack"
	clone.Parent = workspace
	currentTrackModel = clone
	CurrentTrack.Value = TRACK_ORDER[trackIndex]
	TrackUpdate:FireAllClients(TRACK_ORDER[trackIndex], ROTATION_SECONDS)
	task.delay(3, respawnAllOnTrack)
end

local function rotateTrack()
	-- Remove all player cars from the old track
	for _, car in CollectionService:GetTagged("GT3PlayerCar") do
		car:Destroy()
	end
	-- Kill racing players so they respawn on the new track;
	-- players sitting in the menu are left alone.
	for _, player in Players:GetPlayers() do
		if player:GetAttribute("Racing") == true then
			local char = player.Character
			local hum = char and char:FindFirstChildOfClass("Humanoid")
			if hum and hum.Health > 0 then
				hum.Health = 0
			end
		end
	end
	trackIndex = (trackIndex % #TRACK_ORDER) + 1
	loadTrack()
end

loadTrack()

-- Countdown loop
while true do
	for remaining = ROTATION_SECONDS, 0, -1 do
		TrackTimeLeft.Value = remaining
		if remaining == 60 then
			TrackUpdate:FireAllClients(CurrentTrack.Value, remaining)
		end
		if remaining <= 0 then break end
		task.wait(1)
	end
	rotateTrack()
end
