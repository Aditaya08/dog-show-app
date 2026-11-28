'use strict'

const assert = require('node:assert/strict')
const test = require('node:test')
const proxyaddr = require('proxy-addr')

function request(remoteAddress, forwardedFor) {
  return {
    headers: forwardedFor ? { 'x-forwarded-for': forwardedFor } : {},
    socket: { remoteAddress }
  }
}

test('does not use X-Forwarded-For when the peer is untrusted', () => {
  const trustNone = () => false

  assert.equal(
    proxyaddr(request('203.0.113.9', '198.51.100.7'), trustNone),
    '203.0.113.9'
  )
})

test('uses the client address behind an explicitly trusted loopback peer', () => {
  assert.equal(
    proxyaddr(request('127.0.0.1', '198.51.100.7'), 'loopback'),
    '198.51.100.7'
  )
})

test('stops the chain at the first untrusted hop', () => {
  const req = request('10.0.0.2', '198.51.100.7, 192.0.2.8')
  const trust = proxyaddr.compile(['10.0.0.0/8'])

  assert.equal(proxyaddr(req, trust), '192.0.2.8')
  assert.deepEqual(proxyaddr.all(req, trust), ['10.0.0.2', '192.0.2.8'])
})

test('does not trust every IPv4 peer for an undersized mapped IPv6 prefix', () => {
  const req = request('198.51.100.9', '203.0.113.7')
  const undersizedMappedSubnet = proxyaddr.compile(['::ffff:10.0.0.0/8'])

  assert.equal(undersizedMappedSubnet('10.0.0.1', 0), false)
  assert.equal(undersizedMappedSubnet('198.51.100.9', 0), false)
  assert.equal(proxyaddr(req, undersizedMappedSubnet), '198.51.100.9')
})

test('supports IPv4-mapped IPv6 peers with a correctly sized mapped prefix', () => {
  const trust = proxyaddr.compile(['::ffff:10.0.0.0/104'])

  assert.equal(trust('10.0.0.1', 0), true)
  assert.equal(trust('::ffff:10.0.0.1', 0), true)
  assert.equal(trust('198.51.100.9', 0), false)
})

test('supports IPv6 peers and stops at an untrusted IPv6 hop', () => {
  const req = request('::1', '2001:db8::7, 2001:db8::8')
  const trust = proxyaddr.compile(['::1/128'])

  assert.equal(proxyaddr(req, trust), '2001:db8::8')
  assert.deepEqual(proxyaddr.all(req, trust), ['::1', '2001:db8::8'])
})

test('rejects malformed trust addresses and ranges', () => {
  assert.throws(() => proxyaddr.compile(['not-an-ip']), /invalid IP address/)
  assert.throws(() => proxyaddr.compile(['192.0.2.1/33']), /invalid range/)
  assert.throws(() => proxyaddr.compile(['2001:db8::1/129']), /invalid range/)
})
