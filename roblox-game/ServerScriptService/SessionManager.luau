local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local CollectionService = game:GetService("CollectionService")

local GT3 = ReplicatedStorage:WaitForChild("GT3")

local function ensureRemote(name, class)
	local r = GT3:FindFirstChild(name)
	if not r then
		r = Instance.new(class)
		r.Name = name
		r.Parent = GT3
	end
	return r
end

local SessionCommand = ensureRemote("SessionCommand", "RemoteEvent")
local SessionUpdate = ensureRemote("SessionUpdate", "RemoteEvent")
local SessionState = ensureRemote("SessionState", "StringValue")
local SessionHost = ensureRemote("SessionHost", "StringValue")

local COUNTDOWN_SECONDS = 5

local state = "IDLE"
local hostPlayer = nil
local countdownThread = nil

local function broadcast(extra)
	SessionState.Value = state
	SessionHost.Value = hostPlayer and hostPlayer.Name or ""
	SessionUpdate:FireAllClients(state, extra, hostPlayer and hostPlayer.Name or "")
end

local function setCarsFrozen(frozen)
	for _, car in CollectionService:GetTagged("GT3PlayerCar") do
		for _, d in car:GetDescendants() do
			if d:IsA("BasePart") then
				d.Anchored = frozen
		end
		end
		if car:IsA("BasePart") then
			car.Anchored = frozen
		end
	end
end

local function clearRaceTimes()
	for _, p in Players:GetPlayers() do
		p:SetAttribute("RaceStart", nil)
	end
end

local function endSession()
	if countdownThread then
		task.cancel(countdownThread)
		countdownThread = nil
	end
	setCarsFrozen(false)
	clearRaceTimes()
	hostPlayer = nil
	state = "IDLE"
	broadcast()
end

local function startCountdown()
	state = "COUNTDOWN"
	broadcast(COUNTDOWN_SECONDS)
	setCarsFrozen(true)

	countdownThread = task.spawn(function()
		for remaining = COUNTDOWN_SECONDS, 1, -1 do
			broadcast(remaining)
			task.wait(1)
		end
		countdownThread = nil
		if state ~= "COUNTDOWN" then return end

		-- ZIELONE ŚWIATŁO: wspólne zerowanie czasów i start
		local now = os.time()
		for _, p in Players:GetPlayers() do
			if p:GetAttribute("Racing") == true then
				p:SetAttribute("RaceStart", now)
			p:SetAttribute("BestLap", nil)
			end
		end
		setCarsFrozen(false)
		state = "RACING"
		broadcast()
	end)
end

SessionCommand.OnServerEvent:Connect(function(player, command)
	if typeof(command) ~= "string" then return end

	if command == "host" then
		if state == "IDLE" then
			hostPlayer = player
			state = "LOBBY"
			broadcast()
		end

	elseif command == "start" then
		if hostPlayer == player and state == "LOBBY" then
			startCountdown()
		end

	elseif command == "stop" then
		if hostPlayer == player and state ~= "IDLE" then
			endSession()
		end

	elseif command == "leave" then
		if hostPlayer == player then
			endSession()
		end
	end
end)

-- Host opuszcza gre -> koniec sesji
Players.PlayerRemoving:Connect(function(player)
	if hostPlayer == player then
		endSession()
	end
end)

-- Stan poczatkowy
SessionState.Value = state
SessionHost.Value = ""
