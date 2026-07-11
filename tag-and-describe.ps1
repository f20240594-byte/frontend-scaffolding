<#
Sets the GitLab project Description and pushes a release tag.
USAGE (from inside your local clone):
    .\tag-and-describe.ps1 "Laravel-inspired project scaffolding CLI for JS/Vite apps" v0.1.0
#>
param(
    [Parameter(Mandatory=$true)][string]$Description,
    [Parameter(Mandatory=$true)][string]$Tag
)
$ErrorActionPreference = "Stop"

if (-not (Get-Command glab -ErrorAction SilentlyContinue)) {
    Write-Error "glab CLI not found on PATH."
    exit 1
}

glab repo update --description $Description
Write-Host "Project description set." -ForegroundColor Green

git tag -a $Tag -m $Tag
git push origin $Tag
Write-Host "Tag $Tag pushed." -ForegroundColor Green
