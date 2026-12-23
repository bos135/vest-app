            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  центр: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  authBox: { width: '100%', maxWidth: 400, padding: 22, borderRadius: 24, borderWidth: 1 },
  логотип: { fontSize: 34, fontWeight: '900', textAlign: 'center', letterSpacing: 1 },
  sub: { fontSize: 13, textAlign: 'center', marginBottom: 18, marginTop: 4 },
  input: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 12, fontSize: 15 },
  btn: { paddingVertical: 15, borderRadius: 14, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '800', fontSize: 15 },
  outlineBtn: { paddingVertical: 14, borderRadius: 14, alignItems: 'center', borderWidth: 1 },
  typePill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16,
  },
  modalTitle: { fontSize: 19, fontWeight: '800', textAlign: 'center', marginBottom: 14 },
  createSheet: {
    ширина: '100%', максимальная ширина: 500, максимальная высота: '90%',
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    borderWidth: 1,
  },
  mediaPicker: {
    borderWidth: 2, borderStyle: 'dashed', borderRadius: 14,
    padding: 12, justifyContent: 'center', alignItems: 'center',
  },
  floatingWrap: { position: 'absolute', bottom: 18, left: 0, right: 0, alignItems: 'center', paddingHorizontal: 16 },
  floatingBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around',
    width: '100%', maxWidth: 420, height: 68, borderRadius: 34, borderWidth: 1, paddingHorizontal: 14,
    shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: 6 },
    Высота: 10,
  },
  navBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 6 },
  plusWrap: {
    ширина: 54, высота: 54, радиус границы: 27,
    marginTop: -20,
    shadowColor: '#3B82F6', shadowOpacity: 0.5, shadowRadius: 10, elevation: 10,
  },
  plusBtn: {
    ширина: 54, высота: 54, радиус границы: 27,
    justifyContent: 'center', alignItems: 'center',
  },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
});
