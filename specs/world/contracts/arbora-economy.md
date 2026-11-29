# Contract — Arbora data behind the city economy and services

Provider: arbora ARBORA-DATA-MARKET-R002
Provider: arbora ARBORA-DATA-MARKET-R003.1
Provider: arbora ARBORA-DATA-MARKET-R003.3
Provider: arbora ARBORA-DATA-MARKET-R003.4
Provider: arbora ARBORA-OPS-R024.3
Provider: arbora ARBORA-OPS-R061
Provider: arbora ARBORA-OPS-R916.1
Provider: arbora ARBORA-OPS-R961
Provider: arbora ARBORA-DATA-MARKET-R009.8
Provider: arbora ARBORA-DATA-MARKET-R009.9
Provider: arbora ARBORA-OPS-R963
Consumer: arbora-city CITY-WORLD-R069.1
Consumer: arbora-city CITY-WORLD-R069.2
Consumer: arbora-city CITY-WORLD-R069.3
Consumer: arbora-city CITY-WORLD-R069.4
Consumer: arbora-city CITY-WORLD-R081.1
Consumer: arbora-city CITY-WORLD-R081.2

## Wire shape

The economy and service rows read their sources through `CitySource`; the city never calls Arbora itself. Each row names its operation and the fields it reads; the added fields are served by `ARBORA-DATA-MARKET-R009.8`, `ARBORA-DATA-MARKET-R009.9` and `ARBORA-OPS-R963`.

## Refusal codes

A refused read (`SCOPE_REQUIRED`, `AUTH_REQUIRED`) removes only the forms that depend on it, and the legend names the gap.

## Authoritative types

The operation shapes of [the source contract](../../source/contracts/arbora-operations.md).

## Test vectors

The recorded responses named in each row's acceptance test.
