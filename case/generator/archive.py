"""Serialize freshly generated local-coordinate examples without workstation identifiers.

Only called on the new document created by rhout. No input 3DM is rewritten.
The OpenNURBS v8 properties revision chunk is defined in
https://github.com/mcneel/opennurbs/blob/8.x/opennurbs_3dm.h
and https://github.com/mcneel/opennurbs/blob/8.x/opennurbs_3dm_properties.cpp
"""
import struct
import zlib
import rhino3dm as rh

def export_generated(doc, path):
    options=rh.File3dmWriteOptions()
    options.Version=8
    # Writing to a memory archive avoids embedding an absolute machine path.
    raw=bytearray(doc.ToByteArray(options))
    original=rh.File3dm.FromByteArray(bytes(raw))
    if not original or original.ArchiveVersion!=80:
        raise ValueError('Expected a Rhino 8 memory archive')
    fields=[original.CreatedBy or '',original.LastEditedBy or '']
    if any(fields):
        # rhino3dm exposes the workstation names read-only. Restrict changes to
        # the two fields of a known revision record. Preserve all byte offsets.
        tag=struct.pack('<I',0x20008021)
        chunk=raw.find(tag,32,32768)
        if chunk<0:raise ValueError('Unsupported revision history')
        count=struct.unpack_from('<Q',raw,chunk+4)[0]
        lo=chunk+12
        hi=lo+count-4
        if not 8<count<32768 or hi+4>len(raw) or raw[lo]!=0x10:
            raise ValueError('Unknown revision record layout')
        if zlib.crc32(raw[lo:hi])!=struct.unpack_from('<I',raw,hi)[0]:
            raise ValueError('Revision history checksum mismatch')
        pos=lo+1
        for value in fields:
            size=struct.unpack_from('<I',raw,pos)[0]
            pos+=4
            if size:
                encoded=value.encode('utf-16-le')
                if pos+2*size>hi or raw[pos:pos+2*size]!=encoded+bytes(2):
                    raise ValueError('Unexpected name field layout')
                alias='Public model'.ljust(size-1)[:size-1].encode('utf-16-le')
                raw[pos:pos+len(encoded)]=alias
            elif value:raise ValueError('Unexpected empty revision name')
            pos+=size*2+32  # UTF-16 units followed by the eight time fields
        if pos+4!=hi:raise ValueError('Unexpected revision record length')
        struct.pack_into('<I',raw,hi,zlib.crc32(raw[lo:hi]))
    checked=rh.File3dm.FromByteArray(bytes(raw))
    if not checked or len(checked.Objects)!=len(doc.Objects):
        raise ValueError('Cannot read generated model')
    for name in [checked.CreatedBy,checked.LastEditedBy]:
        if name and not 'Public model'.startswith(name.rstrip()):
            raise ValueError('Unexpected author field in output')
    with path.open('xb') as stream:stream.write(raw)
