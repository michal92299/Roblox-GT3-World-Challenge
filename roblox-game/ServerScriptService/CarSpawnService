local Players = game:GetService("Players")
local ServerStorage = game:GetService("ServerStorage")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local CollectionService = game:GetService("CollectionService")

local GT3 = ReplicatedStorage:WaitForChild("GT3")
local RequestCar = GT3:WaitForChild("RequestCar")
local EnterRace = GT3:WaitForChild("EnterRace")

local Templates = ServerStorage:WaitForChild("CarTemplates")

-- Publish the list of available cars so the client menu can read it
local carList = GT3:FindFirstChild("CarList")
if not carList then
	carList = Instance.new("Folder")
	carList.Name = "CarList"
	carList.Parent = GT3
end
for _, template in Templates:GetChildren() do
	if not carList:FindFirstChild(template.Name) then
		local v = Instance.new("StringValue")
		v.Name = template.Name
		v.Value = template.Name
		v.Parent = carList
	end
end

-- Osobne cooldowny: wybranie auta NIE może blokować startu wyścigu (GRAJ)
local lastCarRequest = {}
local lastRaceRequest = {}

-- Sloty startowe w siatce, żeby auta różnych graczy nie respawniły się w sobie
local SLOT_COLS = 4
local SLOT_SPACING_X = 18
local SLOT_SPACING_Z = 34

local function slotOffset(slot)
	local col = (slot - 1) % SLOT_COLS
	local row = math.floor((slot - 1) / SLOT_COLS)
	return Vector3.new(col * SLOT_SPACING_X, 0, row * SLOT_SPACING_Z)
end

local slotOwners = {} -- numer slotu -> UserId

local function assignSlot(player)
	-- jeśli gracz ma już slot, użyj go ponownie
	for i, userId in pairs(slotOwners) do
		if userId == player.UserId then
			player:SetAttribute("SpawnSlot", i)
			return i
		end
	end
	for i = 1, 200 do
		if slotOwners[i] == nil then
			slotOwners[i] = player.UserId
			player:SetAttribute("SpawnSlot", i)
			return i
		end
	end
	return 1
end

local function freeSlotsFor(player)
	for i, userId in pairs(slotOwners) do
		if userId == player.UserId then
			slotOwners[i] = nil
		end
	end
end

local function getPlayerCar(player)
	for _, car in CollectionService:GetTagged("GT3PlayerCar") do
		if car:GetAttribute("OwnerUserId") == player.UserId then
			return car
		end
	end
	return nil
end

-- Where new racers should appear on the current track
local function getTrackAnchor()
	local track = workspace:FindFirstChild("CurrentTrack")
	if not track then return nil end
	local pos = track:GetAttribute("SpawnPos")
	if pos then
		return pos
	end
	for _, d in track:GetDescendants() do
		if d:IsA("SpawnLocation") then
			return d.Position + Vector3.new(0, 5, 0)
		end
	end
	return nil
end

local function spawnCarFor(player)
	local carName = player:GetAttribute("SelectedCar")
	if not carName then return nil end
	local template = Templates:FindFirstChild(carName)
	if not template then return nil end
	local character = player.Character
	if not character then return nil end

	-- remove the player's previous car
	local oldCar = getPlayerCar(player)
	if oldCar then
		oldCar:Destroy()
	end

	local car = template:Clone()
	car:SetAttribute("OwnerUserId", player.UserId)
	CollectionService:AddTag(car, "GT3PlayerCar")

	-- spawn the car a few studs in front of the player
	local pivot = character:GetPivot()
	car:PivotTo(pivot * CFrame.new(0, 3, -16))
	car.Parent = workspace
	return car
end

-- Sadza gracza od razu w fotelu kierowcy (VehicleSeat) auta
local function seatPlayerInCar(player, car)
	if not car then return end
	local character = player.Character
	if not character then return end
	local humanoid = character:FindFirstChildOfClass("Humanoid")
		or character:WaitForChild("Humanoid", 5)
	if not humanoid then return end

	-- znajdź fotel kierowcy (preferuj "DriveSeat", inaczej pierwszy VehicleSeat)
	local seat = car:FindFirstChild("DriveSeat", true)
	if not seat or not seat:IsA("VehicleSeat") then
		for _, d in car:GetDescendants() do
			if d:IsA("VehicleSeat") then
				seat = d
				break
			end
		end
	end
	if seat and seat:IsA("VehicleSeat") and not seat.Occupant then
		seat:Sit(humanoid)
	end
end

-- Car selection: always record the choice; only spawn/swap the actual car
-- if the player is already out on the track.
RequestCar.OnServerEvent:Connect(function(player, carName)
	if typeof(carName) ~= "string" then return end

	-- simple cooldown to prevent spam
	local now = os.clock()
	if lastCarRequest[player.UserId] and now - lastCarRequest[player.UserId] < 1 then return end
	lastCarRequest[player.UserId] = now

	local template = Templates:FindFirstChild(carName)
	if not template then return end

	player:SetAttribute("SelectedCar", carName)

	if player:GetAttribute("Racing") == true then
		-- racing: swap the car right away and put the player back in the seat
		local newCar = spawnCarFor(player)
		seatPlayerInCar(player, newCar)
	else
		-- in menu: just remember the choice, remove any leftover car
		local oldCar = getPlayerCar(player)
		if oldCar then
			oldCar:Destroy()
		end
	end
end)

-- GRAJ pressed: send the player to the track and spawn their car.
-- Blocked (server-side too) when no car has been selected.
EnterRace.OnServerEvent:Connect(function(player)
	local carName = player:GetAttribute("SelectedCar")
	if not carName or not Templates:FindFirstChild(carName) then return end

	local now = os.clock()
	if lastRaceRequest[player.UserId] and now - lastRaceRequest[player.UserId] < 0.5 then return end
	lastRaceRequest[player.UserId] = now

	player:SetAttribute("Racing", true)
	-- czas rozpoczęcia sesji (Unix) - używany przez live timing i HUD gracza
	player:SetAttribute("RaceStart", os.time())

	local character = player.Character
	if not character then return end

	local anchor = getTrackAnchor()
	if anchor then
		local slot = assignSlot(player)
		character:PivotTo(CFrame.new(anchor + slotOffset(slot)))
	end

	local car = spawnCarFor(player)
	seatPlayerInCar(player, car)
end)

-- When a racing player's character respawns (crash, track rotation),
-- spawn their car and put them straight into the driver's seat.
local function hookPlayer(player)
	player.CharacterAdded:Connect(function(character)
		if player:GetAttribute("Racing") ~= true then return end
		task.wait(1)
		if player.Character == character and player:GetAttribute("Racing") == true then
			local car = spawnCarFor(player)
			seatPlayerInCar(player, car)
		end
	end)
end
Players.PlayerAdded:Connect(hookPlayer)
for _, p in Players:GetPlayers() do
	hookPlayer(p)
end

Players.PlayerRemoving:Connect(function(player)
	lastCarRequest[player.UserId] = nil
	lastRaceRequest[player.UserId] = nil
	freeSlotsFor(player)
	local car = getPlayerCar(player)
	if car then
		car:Destroy()
	end
end)
