Param(
  [string]$RemoteUrl = "https://github.com/Bernardes-py/ChatbotAcresenta.git",
  [string]$Branch = "main",
  [string]$UserName = "Acresenta Dev",
  [string]$UserEmail = "dev@acresenta.local"
)

function Ensure-Git {
  $cmd = Get-Command git -ErrorAction SilentlyContinue
  if (-not $cmd) {
    $candidates = @(
      "C:\\Program Files\\Git\\cmd\\git.exe",
      "C:\\Program Files\\Git\\bin\\git.exe",
      "C:\\Program Files (x86)\\Git\\cmd\\git.exe",
      "C:\\Program Files (x86)\\Git\\bin\\git.exe"
    )
    $gitExe = $candidates | Where-Object { Test-Path $_ } | Select-Object -First 1
    if ($gitExe) {
      Set-Alias -Name git -Value $gitExe -Scope Script
    } else {
      Write-Error "Git não encontrado. Instale o Git e execute novamente."
      exit 1
    }
  }
  git --version | Out-Null
}

function Ensure-GitUser {
  $name = ""
  $email = ""
  try { $name = git config --global user.name } catch {}
  try { $email = git config --global user.email } catch {}
  if (-not $name) { git config --global user.name $UserName }
  if (-not $email) { git config --global user.email $UserEmail }
}

function Init-Repo {
  if (-not (Test-Path ".git")) { git init }
  git branch -M $Branch
  git add .
  git commit -m "Inicial: bot de atendimento com testes e web local" --allow-empty
}

function Set-Remote {
  $remotes = git remote
  if ($remotes -notcontains "origin") {
    git remote add origin $RemoteUrl
  } else {
    git remote set-url origin $RemoteUrl
  }
}

function Push-Repo {
  try {
    git push -u origin $Branch
  } catch {
    Write-Warning "Falha ao realizar push. Autentique-se no GitHub e tente novamente:
 - GitHub Desktop (Login)
 - gh auth login
 - git credential-manager"
  }
}

Ensure-Git
Ensure-GitUser
Init-Repo
Set-Remote
Push-Repo
