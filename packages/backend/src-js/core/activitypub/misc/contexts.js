/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ /* eslint:disable:quotemark indent */ const id_v1 = {
    '@context': {
        'id': '@id',
        'type': '@type',
        'cred': 'https://w3id.org/credentials#',
        'dc': 'http://purl.org/dc/terms/',
        'identity': 'https://w3id.org/identity#',
        'perm': 'https://w3id.org/permissions#',
        'ps': 'https://w3id.org/payswarm#',
        'rdf': 'http://www.w3.org/1999/02/22-rdf-syntax-ns#',
        'rdfs': 'http://www.w3.org/2000/01/rdf-schema#',
        'sec': 'https://w3id.org/security#',
        'schema': 'http://schema.org/',
        'xsd': 'http://www.w3.org/2001/XMLSchema#',
        'Group': 'https://www.w3.org/ns/activitystreams#Group',
        'claim': {
            '@id': 'cred:claim',
            '@type': '@id'
        },
        'credential': {
            '@id': 'cred:credential',
            '@type': '@id'
        },
        'issued': {
            '@id': 'cred:issued',
            '@type': 'xsd:dateTime'
        },
        'issuer': {
            '@id': 'cred:issuer',
            '@type': '@id'
        },
        'recipient': {
            '@id': 'cred:recipient',
            '@type': '@id'
        },
        'Credential': 'cred:Credential',
        'CryptographicKeyCredential': 'cred:CryptographicKeyCredential',
        'about': {
            '@id': 'schema:about',
            '@type': '@id'
        },
        'address': {
            '@id': 'schema:address',
            '@type': '@id'
        },
        'addressCountry': 'schema:addressCountry',
        'addressLocality': 'schema:addressLocality',
        'addressRegion': 'schema:addressRegion',
        'comment': 'rdfs:comment',
        'created': {
            '@id': 'dc:created',
            '@type': 'xsd:dateTime'
        },
        'creator': {
            '@id': 'dc:creator',
            '@type': '@id'
        },
        'description': 'schema:description',
        'email': 'schema:email',
        'familyName': 'schema:familyName',
        'givenName': 'schema:givenName',
        'image': {
            '@id': 'schema:image',
            '@type': '@id'
        },
        'label': 'rdfs:label',
        'name': 'schema:name',
        'postalCode': 'schema:postalCode',
        'streetAddress': 'schema:streetAddress',
        'title': 'dc:title',
        'url': {
            '@id': 'schema:url',
            '@type': '@id'
        },
        'Person': 'schema:Person',
        'PostalAddress': 'schema:PostalAddress',
        'Organization': 'schema:Organization',
        'identityService': {
            '@id': 'identity:identityService',
            '@type': '@id'
        },
        'idp': {
            '@id': 'identity:idp',
            '@type': '@id'
        },
        'Identity': 'identity:Identity',
        'paymentProcessor': 'ps:processor',
        'preferences': {
            '@id': 'ps:preferences',
            '@type': '@vocab'
        },
        'cipherAlgorithm': 'sec:cipherAlgorithm',
        'cipherData': 'sec:cipherData',
        'cipherKey': 'sec:cipherKey',
        'digestAlgorithm': 'sec:digestAlgorithm',
        'digestValue': 'sec:digestValue',
        'domain': 'sec:domain',
        'expires': {
            '@id': 'sec:expiration',
            '@type': 'xsd:dateTime'
        },
        'initializationVector': 'sec:initializationVector',
        'member': {
            '@id': 'schema:member',
            '@type': '@id'
        },
        'memberOf': {
            '@id': 'schema:memberOf',
            '@type': '@id'
        },
        'nonce': 'sec:nonce',
        'normalizationAlgorithm': 'sec:normalizationAlgorithm',
        'owner': {
            '@id': 'sec:owner',
            '@type': '@id'
        },
        'password': 'sec:password',
        'privateKey': {
            '@id': 'sec:privateKey',
            '@type': '@id'
        },
        'privateKeyPem': 'sec:privateKeyPem',
        'publicKey': {
            '@id': 'sec:publicKey',
            '@type': '@id'
        },
        'publicKeyPem': 'sec:publicKeyPem',
        'publicKeyService': {
            '@id': 'sec:publicKeyService',
            '@type': '@id'
        },
        'revoked': {
            '@id': 'sec:revoked',
            '@type': 'xsd:dateTime'
        },
        'signature': 'sec:signature',
        'signatureAlgorithm': 'sec:signatureAlgorithm',
        'signatureValue': 'sec:signatureValue',
        'CryptographicKey': 'sec:Key',
        'EncryptedMessage': 'sec:EncryptedMessage',
        'GraphSignature2012': 'sec:GraphSignature2012',
        'LinkedDataSignature2015': 'sec:LinkedDataSignature2015',
        'accessControl': {
            '@id': 'perm:accessControl',
            '@type': '@id'
        },
        'writePermission': {
            '@id': 'perm:writePermission',
            '@type': '@id'
        }
    }
};
const security_v1 = {
    '@context': {
        'id': '@id',
        'type': '@type',
        'dc': 'http://purl.org/dc/terms/',
        'sec': 'https://w3id.org/security#',
        'xsd': 'http://www.w3.org/2001/XMLSchema#',
        'EcdsaKoblitzSignature2016': 'sec:EcdsaKoblitzSignature2016',
        'Ed25519Signature2018': 'sec:Ed25519Signature2018',
        'EncryptedMessage': 'sec:EncryptedMessage',
        'GraphSignature2012': 'sec:GraphSignature2012',
        'LinkedDataSignature2015': 'sec:LinkedDataSignature2015',
        'LinkedDataSignature2016': 'sec:LinkedDataSignature2016',
        'CryptographicKey': 'sec:Key',
        'authenticationTag': 'sec:authenticationTag',
        'canonicalizationAlgorithm': 'sec:canonicalizationAlgorithm',
        'cipherAlgorithm': 'sec:cipherAlgorithm',
        'cipherData': 'sec:cipherData',
        'cipherKey': 'sec:cipherKey',
        'created': {
            '@id': 'dc:created',
            '@type': 'xsd:dateTime'
        },
        'creator': {
            '@id': 'dc:creator',
            '@type': '@id'
        },
        'digestAlgorithm': 'sec:digestAlgorithm',
        'digestValue': 'sec:digestValue',
        'domain': 'sec:domain',
        'encryptionKey': 'sec:encryptionKey',
        'expiration': {
            '@id': 'sec:expiration',
            '@type': 'xsd:dateTime'
        },
        'expires': {
            '@id': 'sec:expiration',
            '@type': 'xsd:dateTime'
        },
        'initializationVector': 'sec:initializationVector',
        'iterationCount': 'sec:iterationCount',
        'nonce': 'sec:nonce',
        'normalizationAlgorithm': 'sec:normalizationAlgorithm',
        'owner': {
            '@id': 'sec:owner',
            '@type': '@id'
        },
        'password': 'sec:password',
        'privateKey': {
            '@id': 'sec:privateKey',
            '@type': '@id'
        },
        'privateKeyPem': 'sec:privateKeyPem',
        'publicKey': {
            '@id': 'sec:publicKey',
            '@type': '@id'
        },
        'publicKeyBase58': 'sec:publicKeyBase58',
        'publicKeyPem': 'sec:publicKeyPem',
        'publicKeyWif': 'sec:publicKeyWif',
        'publicKeyService': {
            '@id': 'sec:publicKeyService',
            '@type': '@id'
        },
        'revoked': {
            '@id': 'sec:revoked',
            '@type': 'xsd:dateTime'
        },
        'salt': 'sec:salt',
        'signature': 'sec:signature',
        'signatureAlgorithm': 'sec:signingAlgorithm',
        'signatureValue': 'sec:signatureValue'
    }
};
const activitystreams = {
    '@context': {
        '@vocab': '_:',
        'xsd': 'http://www.w3.org/2001/XMLSchema#',
        'as': 'https://www.w3.org/ns/activitystreams#',
        'ldp': 'http://www.w3.org/ns/ldp#',
        'vcard': 'http://www.w3.org/2006/vcard/ns#',
        'id': '@id',
        'type': '@type',
        'Accept': 'as:Accept',
        'Activity': 'as:Activity',
        'IntransitiveActivity': 'as:IntransitiveActivity',
        'Add': 'as:Add',
        'Announce': 'as:Announce',
        'Application': 'as:Application',
        'Arrive': 'as:Arrive',
        'Article': 'as:Article',
        'Audio': 'as:Audio',
        'Block': 'as:Block',
        'Collection': 'as:Collection',
        'CollectionPage': 'as:CollectionPage',
        'Relationship': 'as:Relationship',
        'Create': 'as:Create',
        'Delete': 'as:Delete',
        'Dislike': 'as:Dislike',
        'Document': 'as:Document',
        'Event': 'as:Event',
        'Follow': 'as:Follow',
        'Flag': 'as:Flag',
        'Group': 'as:Group',
        'Ignore': 'as:Ignore',
        'Image': 'as:Image',
        'Invite': 'as:Invite',
        'Join': 'as:Join',
        'Leave': 'as:Leave',
        'Like': 'as:Like',
        'Link': 'as:Link',
        'Mention': 'as:Mention',
        'Note': 'as:Note',
        'Object': 'as:Object',
        'Offer': 'as:Offer',
        'OrderedCollection': 'as:OrderedCollection',
        'OrderedCollectionPage': 'as:OrderedCollectionPage',
        'Organization': 'as:Organization',
        'Page': 'as:Page',
        'Person': 'as:Person',
        'Place': 'as:Place',
        'Profile': 'as:Profile',
        'Question': 'as:Question',
        'Reject': 'as:Reject',
        'Remove': 'as:Remove',
        'Service': 'as:Service',
        'TentativeAccept': 'as:TentativeAccept',
        'TentativeReject': 'as:TentativeReject',
        'Tombstone': 'as:Tombstone',
        'Undo': 'as:Undo',
        'Update': 'as:Update',
        'Video': 'as:Video',
        'View': 'as:View',
        'Listen': 'as:Listen',
        'Read': 'as:Read',
        'Move': 'as:Move',
        'Travel': 'as:Travel',
        'IsFollowing': 'as:IsFollowing',
        'IsFollowedBy': 'as:IsFollowedBy',
        'IsContact': 'as:IsContact',
        'IsMember': 'as:IsMember',
        'subject': {
            '@id': 'as:subject',
            '@type': '@id'
        },
        'relationship': {
            '@id': 'as:relationship',
            '@type': '@id'
        },
        'actor': {
            '@id': 'as:actor',
            '@type': '@id'
        },
        'attributedTo': {
            '@id': 'as:attributedTo',
            '@type': '@id'
        },
        'attachment': {
            '@id': 'as:attachment',
            '@type': '@id'
        },
        'bcc': {
            '@id': 'as:bcc',
            '@type': '@id'
        },
        'bto': {
            '@id': 'as:bto',
            '@type': '@id'
        },
        'cc': {
            '@id': 'as:cc',
            '@type': '@id'
        },
        'context': {
            '@id': 'as:context',
            '@type': '@id'
        },
        'current': {
            '@id': 'as:current',
            '@type': '@id'
        },
        'first': {
            '@id': 'as:first',
            '@type': '@id'
        },
        'generator': {
            '@id': 'as:generator',
            '@type': '@id'
        },
        'icon': {
            '@id': 'as:icon',
            '@type': '@id'
        },
        'image': {
            '@id': 'as:image',
            '@type': '@id'
        },
        'inReplyTo': {
            '@id': 'as:inReplyTo',
            '@type': '@id'
        },
        'items': {
            '@id': 'as:items',
            '@type': '@id'
        },
        'instrument': {
            '@id': 'as:instrument',
            '@type': '@id'
        },
        'orderedItems': {
            '@id': 'as:items',
            '@type': '@id',
            '@container': '@list'
        },
        'last': {
            '@id': 'as:last',
            '@type': '@id'
        },
        'location': {
            '@id': 'as:location',
            '@type': '@id'
        },
        'next': {
            '@id': 'as:next',
            '@type': '@id'
        },
        'object': {
            '@id': 'as:object',
            '@type': '@id'
        },
        'oneOf': {
            '@id': 'as:oneOf',
            '@type': '@id'
        },
        'anyOf': {
            '@id': 'as:anyOf',
            '@type': '@id'
        },
        'closed': {
            '@id': 'as:closed',
            '@type': 'xsd:dateTime'
        },
        'origin': {
            '@id': 'as:origin',
            '@type': '@id'
        },
        'accuracy': {
            '@id': 'as:accuracy',
            '@type': 'xsd:float'
        },
        'prev': {
            '@id': 'as:prev',
            '@type': '@id'
        },
        'preview': {
            '@id': 'as:preview',
            '@type': '@id'
        },
        'replies': {
            '@id': 'as:replies',
            '@type': '@id'
        },
        'result': {
            '@id': 'as:result',
            '@type': '@id'
        },
        'audience': {
            '@id': 'as:audience',
            '@type': '@id'
        },
        'partOf': {
            '@id': 'as:partOf',
            '@type': '@id'
        },
        'tag': {
            '@id': 'as:tag',
            '@type': '@id'
        },
        'target': {
            '@id': 'as:target',
            '@type': '@id'
        },
        'to': {
            '@id': 'as:to',
            '@type': '@id'
        },
        'url': {
            '@id': 'as:url',
            '@type': '@id'
        },
        'altitude': {
            '@id': 'as:altitude',
            '@type': 'xsd:float'
        },
        'content': 'as:content',
        'contentMap': {
            '@id': 'as:content',
            '@container': '@language'
        },
        'name': 'as:name',
        'nameMap': {
            '@id': 'as:name',
            '@container': '@language'
        },
        'duration': {
            '@id': 'as:duration',
            '@type': 'xsd:duration'
        },
        'endTime': {
            '@id': 'as:endTime',
            '@type': 'xsd:dateTime'
        },
        'height': {
            '@id': 'as:height',
            '@type': 'xsd:nonNegativeInteger'
        },
        'href': {
            '@id': 'as:href',
            '@type': '@id'
        },
        'hreflang': 'as:hreflang',
        'latitude': {
            '@id': 'as:latitude',
            '@type': 'xsd:float'
        },
        'longitude': {
            '@id': 'as:longitude',
            '@type': 'xsd:float'
        },
        'mediaType': 'as:mediaType',
        'published': {
            '@id': 'as:published',
            '@type': 'xsd:dateTime'
        },
        'radius': {
            '@id': 'as:radius',
            '@type': 'xsd:float'
        },
        'rel': 'as:rel',
        'startIndex': {
            '@id': 'as:startIndex',
            '@type': 'xsd:nonNegativeInteger'
        },
        'startTime': {
            '@id': 'as:startTime',
            '@type': 'xsd:dateTime'
        },
        'summary': 'as:summary',
        'summaryMap': {
            '@id': 'as:summary',
            '@container': '@language'
        },
        'totalItems': {
            '@id': 'as:totalItems',
            '@type': 'xsd:nonNegativeInteger'
        },
        'units': 'as:units',
        'updated': {
            '@id': 'as:updated',
            '@type': 'xsd:dateTime'
        },
        'width': {
            '@id': 'as:width',
            '@type': 'xsd:nonNegativeInteger'
        },
        'describes': {
            '@id': 'as:describes',
            '@type': '@id'
        },
        'formerType': {
            '@id': 'as:formerType',
            '@type': '@id'
        },
        'deleted': {
            '@id': 'as:deleted',
            '@type': 'xsd:dateTime'
        },
        'inbox': {
            '@id': 'ldp:inbox',
            '@type': '@id'
        },
        'outbox': {
            '@id': 'as:outbox',
            '@type': '@id'
        },
        'following': {
            '@id': 'as:following',
            '@type': '@id'
        },
        'followers': {
            '@id': 'as:followers',
            '@type': '@id'
        },
        'streams': {
            '@id': 'as:streams',
            '@type': '@id'
        },
        'preferredUsername': 'as:preferredUsername',
        'endpoints': {
            '@id': 'as:endpoints',
            '@type': '@id'
        },
        'uploadMedia': {
            '@id': 'as:uploadMedia',
            '@type': '@id'
        },
        'proxyUrl': {
            '@id': 'as:proxyUrl',
            '@type': '@id'
        },
        'liked': {
            '@id': 'as:liked',
            '@type': '@id'
        },
        'oauthAuthorizationEndpoint': {
            '@id': 'as:oauthAuthorizationEndpoint',
            '@type': '@id'
        },
        'oauthTokenEndpoint': {
            '@id': 'as:oauthTokenEndpoint',
            '@type': '@id'
        },
        'provideClientKey': {
            '@id': 'as:provideClientKey',
            '@type': '@id'
        },
        'signClientKey': {
            '@id': 'as:signClientKey',
            '@type': '@id'
        },
        'sharedInbox': {
            '@id': 'as:sharedInbox',
            '@type': '@id'
        },
        'Public': {
            '@id': 'as:Public',
            '@type': '@id'
        },
        'source': 'as:source',
        'likes': {
            '@id': 'as:likes',
            '@type': '@id'
        },
        'shares': {
            '@id': 'as:shares',
            '@type': '@id'
        },
        'alsoKnownAs': {
            '@id': 'as:alsoKnownAs',
            '@type': '@id'
        }
    }
};
const context_iris = [
    'https://www.w3.org/ns/activitystreams',
    'https://w3id.org/security/v1'
];
const extension_context_definition = {
    Key: 'sec:Key',
    // as non-standards
    manuallyApprovesFollowers: 'as:manuallyApprovesFollowers',
    sensitive: 'as:sensitive',
    Hashtag: 'as:Hashtag',
    quoteUrl: 'as:quoteUrl',
    // Mastodon
    toot: 'http://joinmastodon.org/ns#',
    Emoji: 'toot:Emoji',
    featured: 'toot:featured',
    discoverable: 'toot:discoverable',
    // schema
    schema: 'http://schema.org#',
    PropertyValue: 'schema:PropertyValue',
    value: 'schema:value',
    // Misskey
    misskey: 'https://misskey-hub.net/ns#',
    '_misskey_content': 'misskey:_misskey_content',
    '_misskey_quote': 'misskey:_misskey_quote',
    '_misskey_reaction': 'misskey:_misskey_reaction',
    '_misskey_votes': 'misskey:_misskey_votes',
    '_misskey_summary': 'misskey:_misskey_summary',
    '_misskey_followedMessage': 'misskey:_misskey_followedMessage',
    '_misskey_requireSigninToViewContents': 'misskey:_misskey_requireSigninToViewContents',
    '_misskey_makeNotesFollowersOnlyBefore': 'misskey:_misskey_makeNotesFollowersOnlyBefore',
    '_misskey_makeNotesHiddenBefore': 'misskey:_misskey_makeNotesHiddenBefore',
    '_misskey_license': 'misskey:_misskey_license',
    'freeText': {
        '@id': 'misskey:freeText',
        '@type': 'schema:text'
    },
    'isCat': 'misskey:isCat',
    // vcard
    vcard: 'http://www.w3.org/2006/vcard/ns#'
};
export const CONTEXT = [
    ...context_iris,
    extension_context_definition
];
export const PRELOADED_CONTEXTS = {
    'https://w3id.org/identity/v1': id_v1,
    'https://w3id.org/security/v1': security_v1,
    'https://www.w3.org/ns/activitystreams': activitystreams
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2FjdGl2aXR5cHViL21pc2MvY29udGV4dHMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB0eXBlIHsgQ29udGV4dCwgSnNvbkxkIH0gZnJvbSAnanNvbmxkL2pzb25sZC1zcGVjLmpzJztcblxuLyogZXNsaW50OmRpc2FibGU6cXVvdGVtYXJrIGluZGVudCAqL1xuY29uc3QgaWRfdjEgPSB7XG5cdCdAY29udGV4dCc6IHtcblx0XHQnaWQnOiAnQGlkJyxcblx0XHQndHlwZSc6ICdAdHlwZScsXG5cblx0XHQnY3JlZCc6ICdodHRwczovL3czaWQub3JnL2NyZWRlbnRpYWxzIycsXG5cdFx0J2RjJzogJ2h0dHA6Ly9wdXJsLm9yZy9kYy90ZXJtcy8nLFxuXHRcdCdpZGVudGl0eSc6ICdodHRwczovL3czaWQub3JnL2lkZW50aXR5IycsXG5cdFx0J3Blcm0nOiAnaHR0cHM6Ly93M2lkLm9yZy9wZXJtaXNzaW9ucyMnLFxuXHRcdCdwcyc6ICdodHRwczovL3czaWQub3JnL3BheXN3YXJtIycsXG5cdFx0J3JkZic6ICdodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjJyxcblx0XHQncmRmcyc6ICdodHRwOi8vd3d3LnczLm9yZy8yMDAwLzAxL3JkZi1zY2hlbWEjJyxcblx0XHQnc2VjJzogJ2h0dHBzOi8vdzNpZC5vcmcvc2VjdXJpdHkjJyxcblx0XHQnc2NoZW1hJzogJ2h0dHA6Ly9zY2hlbWEub3JnLycsXG5cdFx0J3hzZCc6ICdodHRwOi8vd3d3LnczLm9yZy8yMDAxL1hNTFNjaGVtYSMnLFxuXG5cdFx0J0dyb3VwJzogJ2h0dHBzOi8vd3d3LnczLm9yZy9ucy9hY3Rpdml0eXN0cmVhbXMjR3JvdXAnLFxuXG5cdFx0J2NsYWltJzogeyAnQGlkJzogJ2NyZWQ6Y2xhaW0nLCAnQHR5cGUnOiAnQGlkJyB9LFxuXHRcdCdjcmVkZW50aWFsJzogeyAnQGlkJzogJ2NyZWQ6Y3JlZGVudGlhbCcsICdAdHlwZSc6ICdAaWQnIH0sXG5cdFx0J2lzc3VlZCc6IHsgJ0BpZCc6ICdjcmVkOmlzc3VlZCcsICdAdHlwZSc6ICd4c2Q6ZGF0ZVRpbWUnIH0sXG5cdFx0J2lzc3Vlcic6IHsgJ0BpZCc6ICdjcmVkOmlzc3VlcicsICdAdHlwZSc6ICdAaWQnIH0sXG5cdFx0J3JlY2lwaWVudCc6IHsgJ0BpZCc6ICdjcmVkOnJlY2lwaWVudCcsICdAdHlwZSc6ICdAaWQnIH0sXG5cdFx0J0NyZWRlbnRpYWwnOiAnY3JlZDpDcmVkZW50aWFsJyxcblx0XHQnQ3J5cHRvZ3JhcGhpY0tleUNyZWRlbnRpYWwnOiAnY3JlZDpDcnlwdG9ncmFwaGljS2V5Q3JlZGVudGlhbCcsXG5cblx0XHQnYWJvdXQnOiB7ICdAaWQnOiAnc2NoZW1hOmFib3V0JywgJ0B0eXBlJzogJ0BpZCcgfSxcblx0XHQnYWRkcmVzcyc6IHsgJ0BpZCc6ICdzY2hlbWE6YWRkcmVzcycsICdAdHlwZSc6ICdAaWQnIH0sXG5cdFx0J2FkZHJlc3NDb3VudHJ5JzogJ3NjaGVtYTphZGRyZXNzQ291bnRyeScsXG5cdFx0J2FkZHJlc3NMb2NhbGl0eSc6ICdzY2hlbWE6YWRkcmVzc0xvY2FsaXR5Jyxcblx0XHQnYWRkcmVzc1JlZ2lvbic6ICdzY2hlbWE6YWRkcmVzc1JlZ2lvbicsXG5cdFx0J2NvbW1lbnQnOiAncmRmczpjb21tZW50Jyxcblx0XHQnY3JlYXRlZCc6IHsgJ0BpZCc6ICdkYzpjcmVhdGVkJywgJ0B0eXBlJzogJ3hzZDpkYXRlVGltZScgfSxcblx0XHQnY3JlYXRvcic6IHsgJ0BpZCc6ICdkYzpjcmVhdG9yJywgJ0B0eXBlJzogJ0BpZCcgfSxcblx0XHQnZGVzY3JpcHRpb24nOiAnc2NoZW1hOmRlc2NyaXB0aW9uJyxcblx0XHQnZW1haWwnOiAnc2NoZW1hOmVtYWlsJyxcblx0XHQnZmFtaWx5TmFtZSc6ICdzY2hlbWE6ZmFtaWx5TmFtZScsXG5cdFx0J2dpdmVuTmFtZSc6ICdzY2hlbWE6Z2l2ZW5OYW1lJyxcblx0XHQnaW1hZ2UnOiB7ICdAaWQnOiAnc2NoZW1hOmltYWdlJywgJ0B0eXBlJzogJ0BpZCcgfSxcblx0XHQnbGFiZWwnOiAncmRmczpsYWJlbCcsXG5cdFx0J25hbWUnOiAnc2NoZW1hOm5hbWUnLFxuXHRcdCdwb3N0YWxDb2RlJzogJ3NjaGVtYTpwb3N0YWxDb2RlJyxcblx0XHQnc3RyZWV0QWRkcmVzcyc6ICdzY2hlbWE6c3RyZWV0QWRkcmVzcycsXG5cdFx0J3RpdGxlJzogJ2RjOnRpdGxlJyxcblx0XHQndXJsJzogeyAnQGlkJzogJ3NjaGVtYTp1cmwnLCAnQHR5cGUnOiAnQGlkJyB9LFxuXHRcdCdQZXJzb24nOiAnc2NoZW1hOlBlcnNvbicsXG5cdFx0J1Bvc3RhbEFkZHJlc3MnOiAnc2NoZW1hOlBvc3RhbEFkZHJlc3MnLFxuXHRcdCdPcmdhbml6YXRpb24nOiAnc2NoZW1hOk9yZ2FuaXphdGlvbicsXG5cblx0XHQnaWRlbnRpdHlTZXJ2aWNlJzogeyAnQGlkJzogJ2lkZW50aXR5OmlkZW50aXR5U2VydmljZScsICdAdHlwZSc6ICdAaWQnIH0sXG5cdFx0J2lkcCc6IHsgJ0BpZCc6ICdpZGVudGl0eTppZHAnLCAnQHR5cGUnOiAnQGlkJyB9LFxuXHRcdCdJZGVudGl0eSc6ICdpZGVudGl0eTpJZGVudGl0eScsXG5cblx0XHQncGF5bWVudFByb2Nlc3Nvcic6ICdwczpwcm9jZXNzb3InLFxuXHRcdCdwcmVmZXJlbmNlcyc6IHsgJ0BpZCc6ICdwczpwcmVmZXJlbmNlcycsICdAdHlwZSc6ICdAdm9jYWInIH0sXG5cblx0XHQnY2lwaGVyQWxnb3JpdGhtJzogJ3NlYzpjaXBoZXJBbGdvcml0aG0nLFxuXHRcdCdjaXBoZXJEYXRhJzogJ3NlYzpjaXBoZXJEYXRhJyxcblx0XHQnY2lwaGVyS2V5JzogJ3NlYzpjaXBoZXJLZXknLFxuXHRcdCdkaWdlc3RBbGdvcml0aG0nOiAnc2VjOmRpZ2VzdEFsZ29yaXRobScsXG5cdFx0J2RpZ2VzdFZhbHVlJzogJ3NlYzpkaWdlc3RWYWx1ZScsXG5cdFx0J2RvbWFpbic6ICdzZWM6ZG9tYWluJyxcblx0XHQnZXhwaXJlcyc6IHsgJ0BpZCc6ICdzZWM6ZXhwaXJhdGlvbicsICdAdHlwZSc6ICd4c2Q6ZGF0ZVRpbWUnIH0sXG5cdFx0J2luaXRpYWxpemF0aW9uVmVjdG9yJzogJ3NlYzppbml0aWFsaXphdGlvblZlY3RvcicsXG5cdFx0J21lbWJlcic6IHsgJ0BpZCc6ICdzY2hlbWE6bWVtYmVyJywgJ0B0eXBlJzogJ0BpZCcgfSxcblx0XHQnbWVtYmVyT2YnOiB7ICdAaWQnOiAnc2NoZW1hOm1lbWJlck9mJywgJ0B0eXBlJzogJ0BpZCcgfSxcblx0XHQnbm9uY2UnOiAnc2VjOm5vbmNlJyxcblx0XHQnbm9ybWFsaXphdGlvbkFsZ29yaXRobSc6ICdzZWM6bm9ybWFsaXphdGlvbkFsZ29yaXRobScsXG5cdFx0J293bmVyJzogeyAnQGlkJzogJ3NlYzpvd25lcicsICdAdHlwZSc6ICdAaWQnIH0sXG5cdFx0J3Bhc3N3b3JkJzogJ3NlYzpwYXNzd29yZCcsXG5cdFx0J3ByaXZhdGVLZXknOiB7ICdAaWQnOiAnc2VjOnByaXZhdGVLZXknLCAnQHR5cGUnOiAnQGlkJyB9LFxuXHRcdCdwcml2YXRlS2V5UGVtJzogJ3NlYzpwcml2YXRlS2V5UGVtJyxcblx0XHQncHVibGljS2V5JzogeyAnQGlkJzogJ3NlYzpwdWJsaWNLZXknLCAnQHR5cGUnOiAnQGlkJyB9LFxuXHRcdCdwdWJsaWNLZXlQZW0nOiAnc2VjOnB1YmxpY0tleVBlbScsXG5cdFx0J3B1YmxpY0tleVNlcnZpY2UnOiB7ICdAaWQnOiAnc2VjOnB1YmxpY0tleVNlcnZpY2UnLCAnQHR5cGUnOiAnQGlkJyB9LFxuXHRcdCdyZXZva2VkJzogeyAnQGlkJzogJ3NlYzpyZXZva2VkJywgJ0B0eXBlJzogJ3hzZDpkYXRlVGltZScgfSxcblx0XHQnc2lnbmF0dXJlJzogJ3NlYzpzaWduYXR1cmUnLFxuXHRcdCdzaWduYXR1cmVBbGdvcml0aG0nOiAnc2VjOnNpZ25hdHVyZUFsZ29yaXRobScsXG5cdFx0J3NpZ25hdHVyZVZhbHVlJzogJ3NlYzpzaWduYXR1cmVWYWx1ZScsXG5cdFx0J0NyeXB0b2dyYXBoaWNLZXknOiAnc2VjOktleScsXG5cdFx0J0VuY3J5cHRlZE1lc3NhZ2UnOiAnc2VjOkVuY3J5cHRlZE1lc3NhZ2UnLFxuXHRcdCdHcmFwaFNpZ25hdHVyZTIwMTInOiAnc2VjOkdyYXBoU2lnbmF0dXJlMjAxMicsXG5cdFx0J0xpbmtlZERhdGFTaWduYXR1cmUyMDE1JzogJ3NlYzpMaW5rZWREYXRhU2lnbmF0dXJlMjAxNScsXG5cblx0XHQnYWNjZXNzQ29udHJvbCc6IHsgJ0BpZCc6ICdwZXJtOmFjY2Vzc0NvbnRyb2wnLCAnQHR5cGUnOiAnQGlkJyB9LFxuXHRcdCd3cml0ZVBlcm1pc3Npb24nOiB7ICdAaWQnOiAncGVybTp3cml0ZVBlcm1pc3Npb24nLCAnQHR5cGUnOiAnQGlkJyB9LFxuXHR9LFxufSBzYXRpc2ZpZXMgSnNvbkxkO1xuXG5jb25zdCBzZWN1cml0eV92MSA9IHtcblx0J0Bjb250ZXh0Jzoge1xuXHRcdCdpZCc6ICdAaWQnLFxuXHRcdCd0eXBlJzogJ0B0eXBlJyxcblxuXHRcdCdkYyc6ICdodHRwOi8vcHVybC5vcmcvZGMvdGVybXMvJyxcblx0XHQnc2VjJzogJ2h0dHBzOi8vdzNpZC5vcmcvc2VjdXJpdHkjJyxcblx0XHQneHNkJzogJ2h0dHA6Ly93d3cudzMub3JnLzIwMDEvWE1MU2NoZW1hIycsXG5cblx0XHQnRWNkc2FLb2JsaXR6U2lnbmF0dXJlMjAxNic6ICdzZWM6RWNkc2FLb2JsaXR6U2lnbmF0dXJlMjAxNicsXG5cdFx0J0VkMjU1MTlTaWduYXR1cmUyMDE4JzogJ3NlYzpFZDI1NTE5U2lnbmF0dXJlMjAxOCcsXG5cdFx0J0VuY3J5cHRlZE1lc3NhZ2UnOiAnc2VjOkVuY3J5cHRlZE1lc3NhZ2UnLFxuXHRcdCdHcmFwaFNpZ25hdHVyZTIwMTInOiAnc2VjOkdyYXBoU2lnbmF0dXJlMjAxMicsXG5cdFx0J0xpbmtlZERhdGFTaWduYXR1cmUyMDE1JzogJ3NlYzpMaW5rZWREYXRhU2lnbmF0dXJlMjAxNScsXG5cdFx0J0xpbmtlZERhdGFTaWduYXR1cmUyMDE2JzogJ3NlYzpMaW5rZWREYXRhU2lnbmF0dXJlMjAxNicsXG5cdFx0J0NyeXB0b2dyYXBoaWNLZXknOiAnc2VjOktleScsXG5cblx0XHQnYXV0aGVudGljYXRpb25UYWcnOiAnc2VjOmF1dGhlbnRpY2F0aW9uVGFnJyxcblx0XHQnY2Fub25pY2FsaXphdGlvbkFsZ29yaXRobSc6ICdzZWM6Y2Fub25pY2FsaXphdGlvbkFsZ29yaXRobScsXG5cdFx0J2NpcGhlckFsZ29yaXRobSc6ICdzZWM6Y2lwaGVyQWxnb3JpdGhtJyxcblx0XHQnY2lwaGVyRGF0YSc6ICdzZWM6Y2lwaGVyRGF0YScsXG5cdFx0J2NpcGhlcktleSc6ICdzZWM6Y2lwaGVyS2V5Jyxcblx0XHQnY3JlYXRlZCc6IHsgJ0BpZCc6ICdkYzpjcmVhdGVkJywgJ0B0eXBlJzogJ3hzZDpkYXRlVGltZScgfSxcblx0XHQnY3JlYXRvcic6IHsgJ0BpZCc6ICdkYzpjcmVhdG9yJywgJ0B0eXBlJzogJ0BpZCcgfSxcblx0XHQnZGlnZXN0QWxnb3JpdGhtJzogJ3NlYzpkaWdlc3RBbGdvcml0aG0nLFxuXHRcdCdkaWdlc3RWYWx1ZSc6ICdzZWM6ZGlnZXN0VmFsdWUnLFxuXHRcdCdkb21haW4nOiAnc2VjOmRvbWFpbicsXG5cdFx0J2VuY3J5cHRpb25LZXknOiAnc2VjOmVuY3J5cHRpb25LZXknLFxuXHRcdCdleHBpcmF0aW9uJzogeyAnQGlkJzogJ3NlYzpleHBpcmF0aW9uJywgJ0B0eXBlJzogJ3hzZDpkYXRlVGltZScgfSxcblx0XHQnZXhwaXJlcyc6IHsgJ0BpZCc6ICdzZWM6ZXhwaXJhdGlvbicsICdAdHlwZSc6ICd4c2Q6ZGF0ZVRpbWUnIH0sXG5cdFx0J2luaXRpYWxpemF0aW9uVmVjdG9yJzogJ3NlYzppbml0aWFsaXphdGlvblZlY3RvcicsXG5cdFx0J2l0ZXJhdGlvbkNvdW50JzogJ3NlYzppdGVyYXRpb25Db3VudCcsXG5cdFx0J25vbmNlJzogJ3NlYzpub25jZScsXG5cdFx0J25vcm1hbGl6YXRpb25BbGdvcml0aG0nOiAnc2VjOm5vcm1hbGl6YXRpb25BbGdvcml0aG0nLFxuXHRcdCdvd25lcic6IHsgJ0BpZCc6ICdzZWM6b3duZXInLCAnQHR5cGUnOiAnQGlkJyB9LFxuXHRcdCdwYXNzd29yZCc6ICdzZWM6cGFzc3dvcmQnLFxuXHRcdCdwcml2YXRlS2V5JzogeyAnQGlkJzogJ3NlYzpwcml2YXRlS2V5JywgJ0B0eXBlJzogJ0BpZCcgfSxcblx0XHQncHJpdmF0ZUtleVBlbSc6ICdzZWM6cHJpdmF0ZUtleVBlbScsXG5cdFx0J3B1YmxpY0tleSc6IHsgJ0BpZCc6ICdzZWM6cHVibGljS2V5JywgJ0B0eXBlJzogJ0BpZCcgfSxcblx0XHQncHVibGljS2V5QmFzZTU4JzogJ3NlYzpwdWJsaWNLZXlCYXNlNTgnLFxuXHRcdCdwdWJsaWNLZXlQZW0nOiAnc2VjOnB1YmxpY0tleVBlbScsXG5cdFx0J3B1YmxpY0tleVdpZic6ICdzZWM6cHVibGljS2V5V2lmJyxcblx0XHQncHVibGljS2V5U2VydmljZSc6IHsgJ0BpZCc6ICdzZWM6cHVibGljS2V5U2VydmljZScsICdAdHlwZSc6ICdAaWQnIH0sXG5cdFx0J3Jldm9rZWQnOiB7ICdAaWQnOiAnc2VjOnJldm9rZWQnLCAnQHR5cGUnOiAneHNkOmRhdGVUaW1lJyB9LFxuXHRcdCdzYWx0JzogJ3NlYzpzYWx0Jyxcblx0XHQnc2lnbmF0dXJlJzogJ3NlYzpzaWduYXR1cmUnLFxuXHRcdCdzaWduYXR1cmVBbGdvcml0aG0nOiAnc2VjOnNpZ25pbmdBbGdvcml0aG0nLFxuXHRcdCdzaWduYXR1cmVWYWx1ZSc6ICdzZWM6c2lnbmF0dXJlVmFsdWUnLFxuXHR9LFxufSBzYXRpc2ZpZXMgSnNvbkxkO1xuXG5jb25zdCBhY3Rpdml0eXN0cmVhbXMgPSB7XG5cdCdAY29udGV4dCc6IHtcblx0XHQnQHZvY2FiJzogJ186Jyxcblx0XHQneHNkJzogJ2h0dHA6Ly93d3cudzMub3JnLzIwMDEvWE1MU2NoZW1hIycsXG5cdFx0J2FzJzogJ2h0dHBzOi8vd3d3LnczLm9yZy9ucy9hY3Rpdml0eXN0cmVhbXMjJyxcblx0XHQnbGRwJzogJ2h0dHA6Ly93d3cudzMub3JnL25zL2xkcCMnLFxuXHRcdCd2Y2FyZCc6ICdodHRwOi8vd3d3LnczLm9yZy8yMDA2L3ZjYXJkL25zIycsXG5cdFx0J2lkJzogJ0BpZCcsXG5cdFx0J3R5cGUnOiAnQHR5cGUnLFxuXHRcdCdBY2NlcHQnOiAnYXM6QWNjZXB0Jyxcblx0XHQnQWN0aXZpdHknOiAnYXM6QWN0aXZpdHknLFxuXHRcdCdJbnRyYW5zaXRpdmVBY3Rpdml0eSc6ICdhczpJbnRyYW5zaXRpdmVBY3Rpdml0eScsXG5cdFx0J0FkZCc6ICdhczpBZGQnLFxuXHRcdCdBbm5vdW5jZSc6ICdhczpBbm5vdW5jZScsXG5cdFx0J0FwcGxpY2F0aW9uJzogJ2FzOkFwcGxpY2F0aW9uJyxcblx0XHQnQXJyaXZlJzogJ2FzOkFycml2ZScsXG5cdFx0J0FydGljbGUnOiAnYXM6QXJ0aWNsZScsXG5cdFx0J0F1ZGlvJzogJ2FzOkF1ZGlvJyxcblx0XHQnQmxvY2snOiAnYXM6QmxvY2snLFxuXHRcdCdDb2xsZWN0aW9uJzogJ2FzOkNvbGxlY3Rpb24nLFxuXHRcdCdDb2xsZWN0aW9uUGFnZSc6ICdhczpDb2xsZWN0aW9uUGFnZScsXG5cdFx0J1JlbGF0aW9uc2hpcCc6ICdhczpSZWxhdGlvbnNoaXAnLFxuXHRcdCdDcmVhdGUnOiAnYXM6Q3JlYXRlJyxcblx0XHQnRGVsZXRlJzogJ2FzOkRlbGV0ZScsXG5cdFx0J0Rpc2xpa2UnOiAnYXM6RGlzbGlrZScsXG5cdFx0J0RvY3VtZW50JzogJ2FzOkRvY3VtZW50Jyxcblx0XHQnRXZlbnQnOiAnYXM6RXZlbnQnLFxuXHRcdCdGb2xsb3cnOiAnYXM6Rm9sbG93Jyxcblx0XHQnRmxhZyc6ICdhczpGbGFnJyxcblx0XHQnR3JvdXAnOiAnYXM6R3JvdXAnLFxuXHRcdCdJZ25vcmUnOiAnYXM6SWdub3JlJyxcblx0XHQnSW1hZ2UnOiAnYXM6SW1hZ2UnLFxuXHRcdCdJbnZpdGUnOiAnYXM6SW52aXRlJyxcblx0XHQnSm9pbic6ICdhczpKb2luJyxcblx0XHQnTGVhdmUnOiAnYXM6TGVhdmUnLFxuXHRcdCdMaWtlJzogJ2FzOkxpa2UnLFxuXHRcdCdMaW5rJzogJ2FzOkxpbmsnLFxuXHRcdCdNZW50aW9uJzogJ2FzOk1lbnRpb24nLFxuXHRcdCdOb3RlJzogJ2FzOk5vdGUnLFxuXHRcdCdPYmplY3QnOiAnYXM6T2JqZWN0Jyxcblx0XHQnT2ZmZXInOiAnYXM6T2ZmZXInLFxuXHRcdCdPcmRlcmVkQ29sbGVjdGlvbic6ICdhczpPcmRlcmVkQ29sbGVjdGlvbicsXG5cdFx0J09yZGVyZWRDb2xsZWN0aW9uUGFnZSc6ICdhczpPcmRlcmVkQ29sbGVjdGlvblBhZ2UnLFxuXHRcdCdPcmdhbml6YXRpb24nOiAnYXM6T3JnYW5pemF0aW9uJyxcblx0XHQnUGFnZSc6ICdhczpQYWdlJyxcblx0XHQnUGVyc29uJzogJ2FzOlBlcnNvbicsXG5cdFx0J1BsYWNlJzogJ2FzOlBsYWNlJyxcblx0XHQnUHJvZmlsZSc6ICdhczpQcm9maWxlJyxcblx0XHQnUXVlc3Rpb24nOiAnYXM6UXVlc3Rpb24nLFxuXHRcdCdSZWplY3QnOiAnYXM6UmVqZWN0Jyxcblx0XHQnUmVtb3ZlJzogJ2FzOlJlbW92ZScsXG5cdFx0J1NlcnZpY2UnOiAnYXM6U2VydmljZScsXG5cdFx0J1RlbnRhdGl2ZUFjY2VwdCc6ICdhczpUZW50YXRpdmVBY2NlcHQnLFxuXHRcdCdUZW50YXRpdmVSZWplY3QnOiAnYXM6VGVudGF0aXZlUmVqZWN0Jyxcblx0XHQnVG9tYnN0b25lJzogJ2FzOlRvbWJzdG9uZScsXG5cdFx0J1VuZG8nOiAnYXM6VW5kbycsXG5cdFx0J1VwZGF0ZSc6ICdhczpVcGRhdGUnLFxuXHRcdCdWaWRlbyc6ICdhczpWaWRlbycsXG5cdFx0J1ZpZXcnOiAnYXM6VmlldycsXG5cdFx0J0xpc3Rlbic6ICdhczpMaXN0ZW4nLFxuXHRcdCdSZWFkJzogJ2FzOlJlYWQnLFxuXHRcdCdNb3ZlJzogJ2FzOk1vdmUnLFxuXHRcdCdUcmF2ZWwnOiAnYXM6VHJhdmVsJyxcblx0XHQnSXNGb2xsb3dpbmcnOiAnYXM6SXNGb2xsb3dpbmcnLFxuXHRcdCdJc0ZvbGxvd2VkQnknOiAnYXM6SXNGb2xsb3dlZEJ5Jyxcblx0XHQnSXNDb250YWN0JzogJ2FzOklzQ29udGFjdCcsXG5cdFx0J0lzTWVtYmVyJzogJ2FzOklzTWVtYmVyJyxcblx0XHQnc3ViamVjdCc6IHtcblx0XHRcdCdAaWQnOiAnYXM6c3ViamVjdCcsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdyZWxhdGlvbnNoaXAnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOnJlbGF0aW9uc2hpcCcsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdhY3Rvcic6IHtcblx0XHRcdCdAaWQnOiAnYXM6YWN0b3InLFxuXHRcdFx0J0B0eXBlJzogJ0BpZCcsXG5cdFx0fSxcblx0XHQnYXR0cmlidXRlZFRvJzoge1xuXHRcdFx0J0BpZCc6ICdhczphdHRyaWJ1dGVkVG8nLFxuXHRcdFx0J0B0eXBlJzogJ0BpZCcsXG5cdFx0fSxcblx0XHQnYXR0YWNobWVudCc6IHtcblx0XHRcdCdAaWQnOiAnYXM6YXR0YWNobWVudCcsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdiY2MnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOmJjYycsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdidG8nOiB7XG5cdFx0XHQnQGlkJzogJ2FzOmJ0bycsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdjYyc6IHtcblx0XHRcdCdAaWQnOiAnYXM6Y2MnLFxuXHRcdFx0J0B0eXBlJzogJ0BpZCcsXG5cdFx0fSxcblx0XHQnY29udGV4dCc6IHtcblx0XHRcdCdAaWQnOiAnYXM6Y29udGV4dCcsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdjdXJyZW50Jzoge1xuXHRcdFx0J0BpZCc6ICdhczpjdXJyZW50Jyxcblx0XHRcdCdAdHlwZSc6ICdAaWQnLFxuXHRcdH0sXG5cdFx0J2ZpcnN0Jzoge1xuXHRcdFx0J0BpZCc6ICdhczpmaXJzdCcsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdnZW5lcmF0b3InOiB7XG5cdFx0XHQnQGlkJzogJ2FzOmdlbmVyYXRvcicsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdpY29uJzoge1xuXHRcdFx0J0BpZCc6ICdhczppY29uJyxcblx0XHRcdCdAdHlwZSc6ICdAaWQnLFxuXHRcdH0sXG5cdFx0J2ltYWdlJzoge1xuXHRcdFx0J0BpZCc6ICdhczppbWFnZScsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdpblJlcGx5VG8nOiB7XG5cdFx0XHQnQGlkJzogJ2FzOmluUmVwbHlUbycsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdpdGVtcyc6IHtcblx0XHRcdCdAaWQnOiAnYXM6aXRlbXMnLFxuXHRcdFx0J0B0eXBlJzogJ0BpZCcsXG5cdFx0fSxcblx0XHQnaW5zdHJ1bWVudCc6IHtcblx0XHRcdCdAaWQnOiAnYXM6aW5zdHJ1bWVudCcsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdvcmRlcmVkSXRlbXMnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOml0ZW1zJyxcblx0XHRcdCdAdHlwZSc6ICdAaWQnLFxuXHRcdFx0J0Bjb250YWluZXInOiAnQGxpc3QnLFxuXHRcdH0sXG5cdFx0J2xhc3QnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOmxhc3QnLFxuXHRcdFx0J0B0eXBlJzogJ0BpZCcsXG5cdFx0fSxcblx0XHQnbG9jYXRpb24nOiB7XG5cdFx0XHQnQGlkJzogJ2FzOmxvY2F0aW9uJyxcblx0XHRcdCdAdHlwZSc6ICdAaWQnLFxuXHRcdH0sXG5cdFx0J25leHQnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOm5leHQnLFxuXHRcdFx0J0B0eXBlJzogJ0BpZCcsXG5cdFx0fSxcblx0XHQnb2JqZWN0Jzoge1xuXHRcdFx0J0BpZCc6ICdhczpvYmplY3QnLFxuXHRcdFx0J0B0eXBlJzogJ0BpZCcsXG5cdFx0fSxcblx0XHQnb25lT2YnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOm9uZU9mJyxcblx0XHRcdCdAdHlwZSc6ICdAaWQnLFxuXHRcdH0sXG5cdFx0J2FueU9mJzoge1xuXHRcdFx0J0BpZCc6ICdhczphbnlPZicsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdjbG9zZWQnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOmNsb3NlZCcsXG5cdFx0XHQnQHR5cGUnOiAneHNkOmRhdGVUaW1lJyxcblx0XHR9LFxuXHRcdCdvcmlnaW4nOiB7XG5cdFx0XHQnQGlkJzogJ2FzOm9yaWdpbicsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdhY2N1cmFjeSc6IHtcblx0XHRcdCdAaWQnOiAnYXM6YWNjdXJhY3knLFxuXHRcdFx0J0B0eXBlJzogJ3hzZDpmbG9hdCcsXG5cdFx0fSxcblx0XHQncHJldic6IHtcblx0XHRcdCdAaWQnOiAnYXM6cHJldicsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdwcmV2aWV3Jzoge1xuXHRcdFx0J0BpZCc6ICdhczpwcmV2aWV3Jyxcblx0XHRcdCdAdHlwZSc6ICdAaWQnLFxuXHRcdH0sXG5cdFx0J3JlcGxpZXMnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOnJlcGxpZXMnLFxuXHRcdFx0J0B0eXBlJzogJ0BpZCcsXG5cdFx0fSxcblx0XHQncmVzdWx0Jzoge1xuXHRcdFx0J0BpZCc6ICdhczpyZXN1bHQnLFxuXHRcdFx0J0B0eXBlJzogJ0BpZCcsXG5cdFx0fSxcblx0XHQnYXVkaWVuY2UnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOmF1ZGllbmNlJyxcblx0XHRcdCdAdHlwZSc6ICdAaWQnLFxuXHRcdH0sXG5cdFx0J3BhcnRPZic6IHtcblx0XHRcdCdAaWQnOiAnYXM6cGFydE9mJyxcblx0XHRcdCdAdHlwZSc6ICdAaWQnLFxuXHRcdH0sXG5cdFx0J3RhZyc6IHtcblx0XHRcdCdAaWQnOiAnYXM6dGFnJyxcblx0XHRcdCdAdHlwZSc6ICdAaWQnLFxuXHRcdH0sXG5cdFx0J3RhcmdldCc6IHtcblx0XHRcdCdAaWQnOiAnYXM6dGFyZ2V0Jyxcblx0XHRcdCdAdHlwZSc6ICdAaWQnLFxuXHRcdH0sXG5cdFx0J3RvJzoge1xuXHRcdFx0J0BpZCc6ICdhczp0bycsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCd1cmwnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOnVybCcsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdhbHRpdHVkZSc6IHtcblx0XHRcdCdAaWQnOiAnYXM6YWx0aXR1ZGUnLFxuXHRcdFx0J0B0eXBlJzogJ3hzZDpmbG9hdCcsXG5cdFx0fSxcblx0XHQnY29udGVudCc6ICdhczpjb250ZW50Jyxcblx0XHQnY29udGVudE1hcCc6IHtcblx0XHRcdCdAaWQnOiAnYXM6Y29udGVudCcsXG5cdFx0XHQnQGNvbnRhaW5lcic6ICdAbGFuZ3VhZ2UnLFxuXHRcdH0sXG5cdFx0J25hbWUnOiAnYXM6bmFtZScsXG5cdFx0J25hbWVNYXAnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOm5hbWUnLFxuXHRcdFx0J0Bjb250YWluZXInOiAnQGxhbmd1YWdlJyxcblx0XHR9LFxuXHRcdCdkdXJhdGlvbic6IHtcblx0XHRcdCdAaWQnOiAnYXM6ZHVyYXRpb24nLFxuXHRcdFx0J0B0eXBlJzogJ3hzZDpkdXJhdGlvbicsXG5cdFx0fSxcblx0XHQnZW5kVGltZSc6IHtcblx0XHRcdCdAaWQnOiAnYXM6ZW5kVGltZScsXG5cdFx0XHQnQHR5cGUnOiAneHNkOmRhdGVUaW1lJyxcblx0XHR9LFxuXHRcdCdoZWlnaHQnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOmhlaWdodCcsXG5cdFx0XHQnQHR5cGUnOiAneHNkOm5vbk5lZ2F0aXZlSW50ZWdlcicsXG5cdFx0fSxcblx0XHQnaHJlZic6IHtcblx0XHRcdCdAaWQnOiAnYXM6aHJlZicsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdocmVmbGFuZyc6ICdhczpocmVmbGFuZycsXG5cdFx0J2xhdGl0dWRlJzoge1xuXHRcdFx0J0BpZCc6ICdhczpsYXRpdHVkZScsXG5cdFx0XHQnQHR5cGUnOiAneHNkOmZsb2F0Jyxcblx0XHR9LFxuXHRcdCdsb25naXR1ZGUnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOmxvbmdpdHVkZScsXG5cdFx0XHQnQHR5cGUnOiAneHNkOmZsb2F0Jyxcblx0XHR9LFxuXHRcdCdtZWRpYVR5cGUnOiAnYXM6bWVkaWFUeXBlJyxcblx0XHQncHVibGlzaGVkJzoge1xuXHRcdFx0J0BpZCc6ICdhczpwdWJsaXNoZWQnLFxuXHRcdFx0J0B0eXBlJzogJ3hzZDpkYXRlVGltZScsXG5cdFx0fSxcblx0XHQncmFkaXVzJzoge1xuXHRcdFx0J0BpZCc6ICdhczpyYWRpdXMnLFxuXHRcdFx0J0B0eXBlJzogJ3hzZDpmbG9hdCcsXG5cdFx0fSxcblx0XHQncmVsJzogJ2FzOnJlbCcsXG5cdFx0J3N0YXJ0SW5kZXgnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOnN0YXJ0SW5kZXgnLFxuXHRcdFx0J0B0eXBlJzogJ3hzZDpub25OZWdhdGl2ZUludGVnZXInLFxuXHRcdH0sXG5cdFx0J3N0YXJ0VGltZSc6IHtcblx0XHRcdCdAaWQnOiAnYXM6c3RhcnRUaW1lJyxcblx0XHRcdCdAdHlwZSc6ICd4c2Q6ZGF0ZVRpbWUnLFxuXHRcdH0sXG5cdFx0J3N1bW1hcnknOiAnYXM6c3VtbWFyeScsXG5cdFx0J3N1bW1hcnlNYXAnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOnN1bW1hcnknLFxuXHRcdFx0J0Bjb250YWluZXInOiAnQGxhbmd1YWdlJyxcblx0XHR9LFxuXHRcdCd0b3RhbEl0ZW1zJzoge1xuXHRcdFx0J0BpZCc6ICdhczp0b3RhbEl0ZW1zJyxcblx0XHRcdCdAdHlwZSc6ICd4c2Q6bm9uTmVnYXRpdmVJbnRlZ2VyJyxcblx0XHR9LFxuXHRcdCd1bml0cyc6ICdhczp1bml0cycsXG5cdFx0J3VwZGF0ZWQnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOnVwZGF0ZWQnLFxuXHRcdFx0J0B0eXBlJzogJ3hzZDpkYXRlVGltZScsXG5cdFx0fSxcblx0XHQnd2lkdGgnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOndpZHRoJyxcblx0XHRcdCdAdHlwZSc6ICd4c2Q6bm9uTmVnYXRpdmVJbnRlZ2VyJyxcblx0XHR9LFxuXHRcdCdkZXNjcmliZXMnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOmRlc2NyaWJlcycsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdmb3JtZXJUeXBlJzoge1xuXHRcdFx0J0BpZCc6ICdhczpmb3JtZXJUeXBlJyxcblx0XHRcdCdAdHlwZSc6ICdAaWQnLFxuXHRcdH0sXG5cdFx0J2RlbGV0ZWQnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOmRlbGV0ZWQnLFxuXHRcdFx0J0B0eXBlJzogJ3hzZDpkYXRlVGltZScsXG5cdFx0fSxcblx0XHQnaW5ib3gnOiB7XG5cdFx0XHQnQGlkJzogJ2xkcDppbmJveCcsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdvdXRib3gnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOm91dGJveCcsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdmb2xsb3dpbmcnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOmZvbGxvd2luZycsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdmb2xsb3dlcnMnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOmZvbGxvd2VycycsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdzdHJlYW1zJzoge1xuXHRcdFx0J0BpZCc6ICdhczpzdHJlYW1zJyxcblx0XHRcdCdAdHlwZSc6ICdAaWQnLFxuXHRcdH0sXG5cdFx0J3ByZWZlcnJlZFVzZXJuYW1lJzogJ2FzOnByZWZlcnJlZFVzZXJuYW1lJyxcblx0XHQnZW5kcG9pbnRzJzoge1xuXHRcdFx0J0BpZCc6ICdhczplbmRwb2ludHMnLFxuXHRcdFx0J0B0eXBlJzogJ0BpZCcsXG5cdFx0fSxcblx0XHQndXBsb2FkTWVkaWEnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOnVwbG9hZE1lZGlhJyxcblx0XHRcdCdAdHlwZSc6ICdAaWQnLFxuXHRcdH0sXG5cdFx0J3Byb3h5VXJsJzoge1xuXHRcdFx0J0BpZCc6ICdhczpwcm94eVVybCcsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdsaWtlZCc6IHtcblx0XHRcdCdAaWQnOiAnYXM6bGlrZWQnLFxuXHRcdFx0J0B0eXBlJzogJ0BpZCcsXG5cdFx0fSxcblx0XHQnb2F1dGhBdXRob3JpemF0aW9uRW5kcG9pbnQnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOm9hdXRoQXV0aG9yaXphdGlvbkVuZHBvaW50Jyxcblx0XHRcdCdAdHlwZSc6ICdAaWQnLFxuXHRcdH0sXG5cdFx0J29hdXRoVG9rZW5FbmRwb2ludCc6IHtcblx0XHRcdCdAaWQnOiAnYXM6b2F1dGhUb2tlbkVuZHBvaW50Jyxcblx0XHRcdCdAdHlwZSc6ICdAaWQnLFxuXHRcdH0sXG5cdFx0J3Byb3ZpZGVDbGllbnRLZXknOiB7XG5cdFx0XHQnQGlkJzogJ2FzOnByb3ZpZGVDbGllbnRLZXknLFxuXHRcdFx0J0B0eXBlJzogJ0BpZCcsXG5cdFx0fSxcblx0XHQnc2lnbkNsaWVudEtleSc6IHtcblx0XHRcdCdAaWQnOiAnYXM6c2lnbkNsaWVudEtleScsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdzaGFyZWRJbmJveCc6IHtcblx0XHRcdCdAaWQnOiAnYXM6c2hhcmVkSW5ib3gnLFxuXHRcdFx0J0B0eXBlJzogJ0BpZCcsXG5cdFx0fSxcblx0XHQnUHVibGljJzoge1xuXHRcdFx0J0BpZCc6ICdhczpQdWJsaWMnLFxuXHRcdFx0J0B0eXBlJzogJ0BpZCcsXG5cdFx0fSxcblx0XHQnc291cmNlJzogJ2FzOnNvdXJjZScsXG5cdFx0J2xpa2VzJzoge1xuXHRcdFx0J0BpZCc6ICdhczpsaWtlcycsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdzaGFyZXMnOiB7XG5cdFx0XHQnQGlkJzogJ2FzOnNoYXJlcycsXG5cdFx0XHQnQHR5cGUnOiAnQGlkJyxcblx0XHR9LFxuXHRcdCdhbHNvS25vd25Bcyc6IHtcblx0XHRcdCdAaWQnOiAnYXM6YWxzb0tub3duQXMnLFxuXHRcdFx0J0B0eXBlJzogJ0BpZCcsXG5cdFx0fSxcblx0fSxcbn0gc2F0aXNmaWVzIEpzb25MZDtcblxuY29uc3QgY29udGV4dF9pcmlzID0gW1xuXHQnaHR0cHM6Ly93d3cudzMub3JnL25zL2FjdGl2aXR5c3RyZWFtcycsXG5cdCdodHRwczovL3czaWQub3JnL3NlY3VyaXR5L3YxJyxcbl07XG5cbmNvbnN0IGV4dGVuc2lvbl9jb250ZXh0X2RlZmluaXRpb24gPSB7XG5cdEtleTogJ3NlYzpLZXknLFxuXHQvLyBhcyBub24tc3RhbmRhcmRzXG5cdG1hbnVhbGx5QXBwcm92ZXNGb2xsb3dlcnM6ICdhczptYW51YWxseUFwcHJvdmVzRm9sbG93ZXJzJyxcblx0c2Vuc2l0aXZlOiAnYXM6c2Vuc2l0aXZlJyxcblx0SGFzaHRhZzogJ2FzOkhhc2h0YWcnLFxuXHRxdW90ZVVybDogJ2FzOnF1b3RlVXJsJyxcblx0Ly8gTWFzdG9kb25cblx0dG9vdDogJ2h0dHA6Ly9qb2lubWFzdG9kb24ub3JnL25zIycsXG5cdEVtb2ppOiAndG9vdDpFbW9qaScsXG5cdGZlYXR1cmVkOiAndG9vdDpmZWF0dXJlZCcsXG5cdGRpc2NvdmVyYWJsZTogJ3Rvb3Q6ZGlzY292ZXJhYmxlJyxcblx0Ly8gc2NoZW1hXG5cdHNjaGVtYTogJ2h0dHA6Ly9zY2hlbWEub3JnIycsXG5cdFByb3BlcnR5VmFsdWU6ICdzY2hlbWE6UHJvcGVydHlWYWx1ZScsXG5cdHZhbHVlOiAnc2NoZW1hOnZhbHVlJyxcblx0Ly8gTWlzc2tleVxuXHRtaXNza2V5OiAnaHR0cHM6Ly9taXNza2V5LWh1Yi5uZXQvbnMjJyxcblx0J19taXNza2V5X2NvbnRlbnQnOiAnbWlzc2tleTpfbWlzc2tleV9jb250ZW50Jyxcblx0J19taXNza2V5X3F1b3RlJzogJ21pc3NrZXk6X21pc3NrZXlfcXVvdGUnLFxuXHQnX21pc3NrZXlfcmVhY3Rpb24nOiAnbWlzc2tleTpfbWlzc2tleV9yZWFjdGlvbicsXG5cdCdfbWlzc2tleV92b3Rlcyc6ICdtaXNza2V5Ol9taXNza2V5X3ZvdGVzJyxcblx0J19taXNza2V5X3N1bW1hcnknOiAnbWlzc2tleTpfbWlzc2tleV9zdW1tYXJ5Jyxcblx0J19taXNza2V5X2ZvbGxvd2VkTWVzc2FnZSc6ICdtaXNza2V5Ol9taXNza2V5X2ZvbGxvd2VkTWVzc2FnZScsXG5cdCdfbWlzc2tleV9yZXF1aXJlU2lnbmluVG9WaWV3Q29udGVudHMnOiAnbWlzc2tleTpfbWlzc2tleV9yZXF1aXJlU2lnbmluVG9WaWV3Q29udGVudHMnLFxuXHQnX21pc3NrZXlfbWFrZU5vdGVzRm9sbG93ZXJzT25seUJlZm9yZSc6ICdtaXNza2V5Ol9taXNza2V5X21ha2VOb3Rlc0ZvbGxvd2Vyc09ubHlCZWZvcmUnLFxuXHQnX21pc3NrZXlfbWFrZU5vdGVzSGlkZGVuQmVmb3JlJzogJ21pc3NrZXk6X21pc3NrZXlfbWFrZU5vdGVzSGlkZGVuQmVmb3JlJyxcblx0J19taXNza2V5X2xpY2Vuc2UnOiAnbWlzc2tleTpfbWlzc2tleV9saWNlbnNlJyxcblx0J2ZyZWVUZXh0Jzoge1xuXHRcdCdAaWQnOiAnbWlzc2tleTpmcmVlVGV4dCcsXG5cdFx0J0B0eXBlJzogJ3NjaGVtYTp0ZXh0Jyxcblx0fSxcblx0J2lzQ2F0JzogJ21pc3NrZXk6aXNDYXQnLFxuXHQvLyB2Y2FyZFxuXHR2Y2FyZDogJ2h0dHA6Ly93d3cudzMub3JnLzIwMDYvdmNhcmQvbnMjJyxcbn0gc2F0aXNmaWVzIENvbnRleHQ7XG5cbmV4cG9ydCBjb25zdCBDT05URVhUOiAoc3RyaW5nIHwgQ29udGV4dClbXSA9IFsuLi5jb250ZXh0X2lyaXMsIGV4dGVuc2lvbl9jb250ZXh0X2RlZmluaXRpb25dO1xuXG5leHBvcnQgY29uc3QgUFJFTE9BREVEX0NPTlRFWFRTOiBSZWNvcmQ8c3RyaW5nLCBKc29uTGQ+ID0ge1xuXHQnaHR0cHM6Ly93M2lkLm9yZy9pZGVudGl0eS92MSc6IGlkX3YxLFxuXHQnaHR0cHM6Ly93M2lkLm9yZy9zZWN1cml0eS92MSc6IHNlY3VyaXR5X3YxLFxuXHQnaHR0cHM6Ly93d3cudzMub3JnL25zL2FjdGl2aXR5c3RyZWFtcyc6IGFjdGl2aXR5c3RyZWFtcyxcbn07XG4iXSwibmFtZXMiOlsiaWRfdjEiLCJzZWN1cml0eV92MSIsImFjdGl2aXR5c3RyZWFtcyIsImNvbnRleHRfaXJpcyIsImV4dGVuc2lvbl9jb250ZXh0X2RlZmluaXRpb24iLCJLZXkiLCJtYW51YWxseUFwcHJvdmVzRm9sbG93ZXJzIiwic2Vuc2l0aXZlIiwiSGFzaHRhZyIsInF1b3RlVXJsIiwidG9vdCIsIkVtb2ppIiwiZmVhdHVyZWQiLCJkaXNjb3ZlcmFibGUiLCJzY2hlbWEiLCJQcm9wZXJ0eVZhbHVlIiwidmFsdWUiLCJtaXNza2V5IiwidmNhcmQiLCJDT05URVhUIiwiUFJFTE9BREVEX0NPTlRFWFRTIl0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0MsR0FJRCxtQ0FBbUMsR0FDbkMsTUFBTUEsUUFBUTtJQUNiLFlBQVk7UUFDWCxNQUFNO1FBQ04sUUFBUTtRQUVSLFFBQVE7UUFDUixNQUFNO1FBQ04sWUFBWTtRQUNaLFFBQVE7UUFDUixNQUFNO1FBQ04sT0FBTztRQUNQLFFBQVE7UUFDUixPQUFPO1FBQ1AsVUFBVTtRQUNWLE9BQU87UUFFUCxTQUFTO1FBRVQsU0FBUztZQUFFLE9BQU87WUFBYyxTQUFTO1FBQU07UUFDL0MsY0FBYztZQUFFLE9BQU87WUFBbUIsU0FBUztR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